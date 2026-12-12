import assert from "node:assert/strict";
import { access, readFile, readdir } from "node:fs/promises";
import { dirname, join, relative } from "node:path";
import { isLanguage, languages, systemLanguage } from "../src/languages.js";

const codes = Object.keys(languages);
const read = path => readFile(path, "utf8");
const placeholders = text => (text.match(/\{\w+\}/g) ?? []).sort();
const keys = object => Object.keys(object).sort();
const readme = code => code === "zh-CN" ? "README.md" : `docs/README.${code}.md`;
const { productName } = JSON.parse(await read("src-tauri/tauri.conf.json"));
const releases = `https://github.com/volunteer1024/${productName}/releases`;
const developmentDMG = `${releases}/download/continuous/${productName}_aarch64.dmg`;

for (const code of codes) {
  assert.equal(systemLanguage([code]), code);
}
for (const [preferences, expected] of [
  [["zh-Hant", "en"], "zh-TW"], [["zh-HK"], "zh-TW"], [["zh-MO"], "zh-TW"],
  [["zh-Hans-TW"], "zh-CN"], [["zh_SG"], "zh-CN"], [["pt-PT"], "pt-BR"],
  [["bad tag", "da-DK", "es-MX"], "es"], [["ar-EG"], "ar"], [["sv-SE"], "en"], [[], "en"],
]) {
  assert.equal(systemLanguage(preferences), expected, preferences.join(", "));
}
assert.ok(!isLanguage("constructor") && !isLanguage("system") && !isLanguage(null));

async function checkCatalog(directory) {
  const filenames = (await readdir(directory)).filter(file => file.endsWith(".json"));
  assert.deepEqual(filenames.sort(), codes.map(code => code + ".json").sort(), directory);
  const catalogs = Object.fromEntries(await Promise.all(codes.map(async code => {
    const text = await read(`${directory}/${code}.json`);
    return [code, JSON.parse(text)];
  })));
  const reference = catalogs.en;
  for (const [code, messages] of Object.entries(catalogs)) {
    assert.deepEqual(keys(messages), keys(reference), `${directory}/${code}.json`);
    for (const [key, value] of Object.entries(messages)) {
      const where = `${directory}/${code}.json · ${key}`;
      assert.ok(typeof value === "string" && value.trim(), where);
      assert.deepEqual(placeholders(value), placeholders(reference[key]), where);
      if (reference[key].includes(productName)) assert.ok(value.includes(productName), where);
    }
  }
  return reference;
}

const [scan, details, native, html, guide, plist] = await Promise.all([
  checkCatalog("src/locales/scan"),
  checkCatalog("src/locales/details"),
  checkCatalog("src-tauri/locales"),
  read("index.html"),
  read("src-tauri/dmg/install-guide.html"),
  read("src-tauri/Info.plist"),
]);
const ui = { ...scan, ...details };
assert.ok(html.includes(`<title>${productName}</title>`), "Application title");
assert.equal(keys(ui).length, keys(scan).length + keys(details).length, "Duplicate UI keys");
assert.deepEqual(placeholders(scan.intro), ["{folder}"]);
for (const [, key] of html.matchAll(/data-i18n(?:-aria-label|-title|-placeholder)?="([^"]+)"/g)) {
  assert.ok(Object.hasOwn(ui, key), `Unknown translation key in index.html · ${key}`);
}
const permissions = [...plist.matchAll(/<key>(NS\w+UsageDescription)<\/key>/g)].map(match => match[1]).sort();
assert.ok(permissions.length >= 5);
await Promise.all(codes.map(async code => {
  const folder = ({ "zh-CN": "zh-Hans", "zh-TW": "zh-Hant" })[code] ?? code;
  const file = readme(code);
  const [strings, doc] = await Promise.all([
    read(`src-tauri/macos/${folder}.lproj/InfoPlist.strings`),
    read(file),
  ]);
  const localized = [...strings.matchAll(/^"(NS\w+UsageDescription)"\s*=\s*"(.+)";/gm)];
  assert.deepEqual(localized.map(match => match[1]).sort(), permissions, folder);
  assert.ok(localized.every(match => match[2].includes(productName)), `Permission prompts · ${folder}`);
  assert.ok(doc.startsWith(`# ${productName}\n`), `Project name in ${file}`);
  for (const other of codes.filter(other => other !== code)) {
    const link = relative(dirname(file), readme(other));
    assert.ok(doc.includes(`](${link})`), `Missing link in ${file} to ${link}`);
  }
  const links = [...doc.matchAll(/(!?)\[([^\]]*)\]\(([^)]+)\)/g)];
  for (const url of [developmentDMG, `${developmentDMG}.sha256`, `${releases}/tag/continuous`, `${releases}/latest`]) {
    assert.ok(links.some(([, image, label, target]) => !image && label.trim() && target === url), `Missing download link in ${file} to ${url}`);
  }
  await Promise.all(links.map(async ([, image, label, target]) => {
    if (image) assert.ok(label.trim(), `Missing image description in ${file} for ${target}`);
    if (!/^(?:[a-z]+:|#|\/)/i.test(target)) {
      await access(join(dirname(file), target.split("#")[0]));
    }
  }));
  const section = guide.match(new RegExp(`<section [^>]*lang="${code}"[^>]*>.*?</section>`, "s"))?.[0];
  assert.ok(section?.includes(`data-name="${languages[code]}"`), `Missing guide for ${code}`);
  assert.ok(section.match(/<h1\b[^>]*>(.*?)<\/h1>/s)?.[1].includes(productName), `Guide title · ${code}`);
  assert.ok(section.includes(`dir="${code === "ar" ? "rtl" : "ltr"}"`), `Guide direction · ${code}`);
  assert.ok(section.includes("Command+C") && section.includes("Command+V"), `Keyboard installation · ${code}`);
}));
console.log(`Checked ${codes.length} languages, each with ${keys(ui).length} UI strings, ${keys(native).length} native strings, ${permissions.length} privacy messages, README and install guide.`);
