import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { after, before, describe, test } from "node:test";
import axe from "axe-core";
import { chromium } from "playwright";
import { preview } from "vite";
import { languages } from "../src/languages.js";
import { mockTauri } from "./tauri-mock.mjs";

let browser, server;
before(async () => {
  server = await preview({ preview: { host: "127.0.0.1", port: 0, strictPort: true } });
  browser = await chromium.launch();
});
after(async () => {
  await Promise.all([browser?.close(), server?.close()]);
});

async function openApp(t, options = {}) {
  const page = await browser.newPage({ locale: "en-US", reducedMotion: "reduce", ...options });
  const errors = [];
  page.setDefaultTimeout(8000);
  page.on("pageerror", error => errors.push(error.message));
  t.after(async () => {
    const unexpected = await page.evaluate(() => window.mock.unexpected);
    await page.close();
    assert.deepEqual([...errors, ...unexpected], []);
  });
  await page.addInitScript(mockTauri);
  await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/`);
  return page;
}

const alpha = "/fixture/alpha/node_modules";
const alphaRow = `.result-row[data-path="${alpha}"]`;

async function runScan(page) {
  await page.locator("#target-scan").click();
  await page.locator(alphaRow).waitFor();
}

async function audit(page, view) {
  const violations = await page.evaluate(async () => {
    const results = await window.axe.run({
      runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
    });
    return results.violations.map(({ id, nodes }) => ({
      id, nodes: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
    }));
  });
  assert.deepEqual(violations, [], `Accessibility violations on ${view}`);
}

describe("NodeModulesCleaner", { concurrency: true }, () => {
  test("all 18 languages preserve scan results, filters, selection and keyboard focus", async t => {
    const page = await openApp(t, { locale: "zh-HK", viewport: { width: 701, height: 680 } });
    const root = page.locator("html");
    const picker = page.locator("#language");
    const title = await page.title();
    assert.equal(title, "NodeModulesCleaner");
    assert.equal(await page.locator(".wordmark").innerText(), title);
    assert.equal(await root.getAttribute("lang"), "zh-TW");
    const locales = Object.keys(languages);
    assert.equal(locales.length, 18);
    assert.equal(await picker.locator("option").count(), locales.length + 1);
    await runScan(page);
    const checkbox = page.locator(alphaRow).getByRole("checkbox");
    await checkbox.check();
    await page.locator("#result-search").fill("alpha");
    await page.locator("#result-sort").selectOption("path");

    const catalogs = await Promise.all(locales.map(async lang => {
      const [scan, details] = await Promise.all(["scan", "details"].map(async group =>
        JSON.parse(await readFile(`src/locales/${group}/${lang}.json`, "utf8"))));
      const project = lang === "ar" ? "\u2068alpha\u2069" : "alpha";
      return { lang, scan, name: details.rowSelect.replace("{project}", project) };
    }));
    for (const { lang, scan, name } of catalogs) {
      await page.locator("#open-settings").press("Enter");
      assert.equal(await page.locator("#settings-heading:focus").count(), 1);
      await picker.focus();
      await picker.selectOption(lang);
      assert.equal(await page.locator("#language:focus").count(), 1);
      assert.equal(await root.getAttribute("lang"), lang);
      assert.equal(await root.getAttribute("dir"), lang === "ar" ? "rtl" : "ltr");
      assert.equal(await page.evaluate(() => window.mock.language), lang);
      await page.keyboard.press("Escape");
      assert.equal(await page.locator("#open-settings:focus").count(), 1);
      assert.equal(await page.locator("#scan-heading").textContent(), scan.heading);
      assert.equal(await page.locator("#activity-text").textContent(), scan.complete);
      const [brand, nav, status] = await page.locator(".wordmark span:last-child, .workspace-nav, #activity")
        .evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect()));
      const [left, right] = lang === "ar" ? [status, brand] : [brand, status];
      assert.ok(left.right <= nav.left && nav.right <= right.left, `Title bar overlap in ${lang}`);
      assert.equal(await page.locator("#results-scroll").getAttribute("aria-label"), scan.moduleList);
      assert.equal(await page.locator("#result-search").inputValue(), "alpha");
      assert.equal(await page.locator("#result-sort").inputValue(), "path");
      assert.equal(await page.locator(alphaRow).getByRole("checkbox", { name, exact: true }).isChecked(), true);
      assert.equal(await page.locator(".result-row").count(), 2);
      assert.equal(await page.locator("#delete-selected").isEnabled(), true);
    }
    const saved = await picker.inputValue();
    await page.reload();
    assert.equal(await root.getAttribute("lang"), saved);
    await page.locator("#open-settings").click();
    await picker.selectOption("system");
    assert.equal(await root.getAttribute("lang"), "zh-TW");
  });

  test("keyboard cleanup requires review and defaults back to Trash after cancellation", async t => {
    const page = await openApp(t);
    const dialog = page.locator("#delete-dialog");
    const trash = dialog.locator('input[value="trash"]');
    await runScan(page);
    await page.locator("#results-scroll").press("ArrowDown");
    assert.equal(await page.locator(`${alphaRow}:focus`).count(), 1);
    await page.keyboard.press("Meta+Backspace");
    assert.equal(await dialog.isVisible(), false);
    await page.keyboard.press("Space");
    assert.equal(await page.locator(alphaRow).getByRole("checkbox").isChecked(), true);
    await page.keyboard.press("Meta+Backspace");
    assert.equal(await trash.isChecked(), true);
    assert.equal(await page.locator("#delete-dialog input:focus").inputValue(), "trash");
    await page.keyboard.press("ArrowDown");
    assert.equal(await page.locator("#delete-permanent").isChecked(), true);
    await page.keyboard.press("Escape");
    await page.locator(`${alphaRow}:focus`).waitFor();

    await page.locator("#result-search").press("Meta+Backspace");
    assert.equal(await dialog.isVisible(), false);
    await page.locator("#delete-selected").click();
    assert.deepEqual(await page.locator("#delete-paths li").allTextContents(), [alpha]);
    assert.equal(await trash.isChecked(), true);
    assert.deepEqual(await page.evaluate(() => window.mock.deletions), []);
    await page.locator("#delete-confirm").click();
    assert.deepEqual(await page.evaluate(() => window.mock.deletions), [{ paths: [alpha], permanent: false }]);
    await page.locator(alphaRow).waitFor({ state: "hidden" });
    assert.equal(await page.locator(".result-row").count(), 2);
  });

  for (const colorScheme of ["light", "dark"]) {
    test(`axe WCAG A/AA checks in ${colorScheme} mode`, async t => {
      const page = await openApp(t, { colorScheme, viewport: { width: 960, height: 680 } });
      await page.addScriptTag({ content: axe.source });
      assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme), colorScheme);
      await audit(page, "start");
      await page.locator("#open-settings").click();
      await audit(page, "settings");
      await page.keyboard.press("Escape");
      await runScan(page);
      await page.locator(alphaRow).getByRole("checkbox").check();
      await audit(page, "results");
      await page.locator("#skipped-button").click();
      await audit(page, "skipped folders");
      await page.keyboard.press("Escape");
      await page.locator("#delete-selected").click();
      await audit(page, "cleanup confirmation");
    });
  }
});
