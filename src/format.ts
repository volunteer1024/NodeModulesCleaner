import { locale, t } from "./i18n";

const units = ["B", "KiB", "MiB", "GiB", "TiB", "PiB"];

function createFormats() {
  return {
    decimal: new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }),
    integer: new Intl.NumberFormat(locale),
    date: new Intl.DateTimeFormat(locale, { year: "numeric", month: "2-digit", day: "2-digit" }),
    collator: new Intl.Collator(locale, { numeric: true, sensitivity: "base" }),
  };
}

export let formats = createFormats();
export function refreshFormats() {
  formats = createFormats();
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${formats.integer.format(bytes)} B`;
  const power = Math.min(Math.floor(Math.log2(bytes) / 10), units.length - 1);
  return `${formats.decimal.format(bytes / 1024 ** power)} ${units[power]}`;
}

export const formatInteger = (number: number) => formats.integer.format(number);
export const formatDate = (ms: number) => ms > 0 ? formats.date.format(ms) : "—";

export function homeRelative(path: string, home: string): string {
  if (!home) return path;
  if (path === home) return "~";
  return path.startsWith(`${home}/`) ? `~${path.slice(home.length)}` : path;
}

export function errorText(error: unknown): string {
  if (error instanceof Error) return error.message;
  return typeof error === "string" && error ? error : t("failure");
}
