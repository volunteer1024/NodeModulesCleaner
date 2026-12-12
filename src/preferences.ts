import type { Appearance } from "./api";
import { isLanguage, languages } from "./languages";
import type { LanguageSetting } from "./i18n";
import { get } from "./dom";

const STORAGE_KEY = "nodeclean.preferences.v1";

interface Preferences {
  language: LanguageSetting;
  appearance: Appearance;
  contrast: boolean;
  reduceMotion: boolean;
  skipLibrary: boolean;
  skipCaches: boolean;
  includeHidden: boolean;
}

function isAppearance(value: unknown): value is Appearance {
  return value === "system" || value === "light" || value === "dark";
}

function loadPreferences(): Preferences {
  let saved: Partial<Record<keyof Preferences, unknown>> = {};
  try {
    const value: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (value !== null && typeof value === "object") saved = value;
  } catch {
    // The controls still work for the session if storage is unavailable.
  }
  return {
    language: isLanguage(saved.language) ? saved.language : "system",
    appearance: isAppearance(saved.appearance) ? saved.appearance : "system",
    contrast: saved.contrast === true,
    reduceMotion: saved.reduceMotion === true,
    skipLibrary: saved.skipLibrary !== false,
    skipCaches: saved.skipCaches !== false,
    includeHidden: saved.includeHidden === true,
  };
}

export function initPreferences(
  onAppearance: (theme: Appearance) => void,
  onLanguage: (setting: LanguageSetting) => void,
) {
  const settings = loadPreferences();
  const appearanceChoices = document.querySelectorAll<HTMLInputElement>('input[name="appearance"]');
  const checkboxes = {
    contrast: get<HTMLInputElement>("pref-contrast"),
    reduceMotion: get<HTMLInputElement>("pref-motion"),
    skipLibrary: get<HTMLInputElement>("skip-library"),
    skipCaches: get<HTMLInputElement>("skip-caches"),
    includeHidden: get<HTMLInputElement>("include-hidden"),
  };
  const attributes = document.documentElement.dataset;

  function applyAccessibility() {
    if (settings.contrast) attributes.contrast = "more";
    else delete attributes.contrast;
    if (settings.reduceMotion) attributes.motion = "reduce";
    else delete attributes.motion;
  }

  function applyAppearance() {
    attributes.theme = settings.appearance;
    onAppearance(settings.appearance);
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // The current settings remain applied.
    }
  }

  const picker = get<HTMLSelectElement>("language");
  picker.add(new Option("", "system"));
  for (const [code, name] of Object.entries(languages)) {
    const option = new Option(name, code);
    option.lang = code;
    option.dir = code === "ar" ? "rtl" : "ltr";
    picker.add(option);
  }
  picker.value = settings.language;
  picker.addEventListener("change", () => {
    settings.language = isLanguage(picker.value) ? picker.value : "system";
    onLanguage(settings.language);
    save();
  });
  window.addEventListener("languagechange", () => {
    if (settings.language === "system") onLanguage("system");
  });

  for (const choice of appearanceChoices) {
    choice.checked = choice.value === settings.appearance;
    choice.addEventListener("change", () => {
      if (!choice.checked || !isAppearance(choice.value)) return;
      settings.appearance = choice.value;
      applyAppearance();
      save();
    });
  }
  for (const key of Object.keys(checkboxes) as Array<keyof typeof checkboxes>) {
    const control = checkboxes[key];
    control.checked = settings[key];
    control.addEventListener("change", () => {
      settings[key] = control.checked;
      applyAccessibility();
      save();
    });
  }

  onLanguage(settings.language);
  applyAccessibility();
  applyAppearance();
}
