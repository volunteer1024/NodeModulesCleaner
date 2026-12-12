import type nativeMessages from "../src-tauri/locales/en.json";
import type scan from "./locales/scan/en.json";
import type details from "./locales/details/en.json";
import { systemLanguage, languages } from "./languages";

export type Language = keyof typeof languages;
export type LanguageSetting = Language | "system";
export type MessageKey = keyof typeof scan | keyof typeof details;

type Catalog = Record<MessageKey, string>;
const files = import.meta.glob<Partial<Catalog>>("./locales/*/*.json", {
  eager: true,
  import: "default",
});

// Reasons for unreadable paths stay translatable after a scan has finished.
const native = import.meta.glob<typeof nativeMessages>("../src-tauri/locales/*.json", {
  eager: true,
  import: "default",
});

export function skippedReason(key: keyof typeof nativeMessages) {
  const strings = native[`../src-tauri/locales/${locale}.json`]!;
  return strings[key] ?? strings.io_failed;
}

function catalog(code: Language) {
  return {
    ...files[`./locales/scan/${code}.json`],
    ...files[`./locales/details/${code}.json`],
  };
}

const fallback = catalog("en");
export let locale: Language = "en";
let messages = fallback;

export function t(key: MessageKey, values?: Record<string, string>): string {
  const template = messages[key] ?? fallback[key] ?? key;
  if (!values) return template;
  return template.replace(/\{(\w+)\}/g, (_, name: string) => {
    const value = values[name] ?? "";
    return locale === "ar" ? `\u2068${value}\u2069` : value;
  });
}

export function applyLanguage(setting: LanguageSetting) {
  const system = systemLanguage(navigator.languages?.length ? navigator.languages : [navigator.language]);
  locale = setting === "system" ? system : setting;
  messages = catalog(locale);
  const root = document.documentElement;
  root.lang = locale;
  root.dir = locale === "ar" ? "rtl" : "ltr";

  for (const node of document.querySelectorAll<HTMLElement>("[data-i18n]")) {
    node.textContent = t(node.dataset.i18n as MessageKey);
  }
  for (const attribute of ["aria-label", "title", "placeholder"]) {
    const source = `data-i18n-${attribute}`;
    for (const node of document.querySelectorAll(`[${source}]`)) {
      node.setAttribute(attribute, t(node.getAttribute(source) as MessageKey));
    }
  }
  // Keep the technical identifier selectable, with no HTML in the translations.
  const intro = document.getElementById("intro-description")!;
  const folder = document.createElement("code");
  folder.dir = "ltr";
  folder.textContent = "node_modules";
  const [before, after] = t("intro").split("{folder}");
  intro.replaceChildren(before ?? "", folder, after ?? "");

  const automatic = document.querySelector<HTMLOptionElement>('#language option[value="system"]')!;
  automatic.textContent = `${t("languageSystem")} · ${languages[system]}`;
}
