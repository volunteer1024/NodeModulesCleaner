// Native names keep the language picker usable even after choosing an unfamiliar language.
export const languages = {
  "zh-CN": "简体中文",
  "zh-TW": "繁體中文",
  en: "English",
  ja: "日本語",
  ko: "한국어",
  es: "Español",
  fr: "Français",
  de: "Deutsch",
  it: "Italiano",
  "pt-BR": "Português (Brasil)",
  ru: "Русский",
  nl: "Nederlands",
  pl: "Polski",
  tr: "Türkçe",
  ar: "العربية",
  hi: "हिन्दी",
  id: "Bahasa Indonesia",
  vi: "Tiếng Việt",
};

/** @param {unknown} code
 *  @returns {code is keyof typeof languages}
 */
export function isLanguage(code) {
  return typeof code === "string" && Object.hasOwn(languages, code);
}

/** @param {readonly string[]} preferences
 *  @returns {keyof typeof languages}
 */
export function systemLanguage(preferences) {
  for (const tag of preferences) {
    try {
      const locale = new Intl.Locale(tag.replaceAll("_", "-"));
      if (locale.language === "zh") {
        return locale.maximize().script === "Hant" ? "zh-TW" : "zh-CN";
      }
      if (locale.language === "pt") return "pt-BR";
      if (isLanguage(locale.language)) return locale.language;
    } catch {
      // Ignore malformed tags and try the next preferred language.
    }
  }
  return "en";
}
