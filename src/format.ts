const units = ["B", "KiB", "MiB", "GiB", "TiB", "PiB"];
const decimal = new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 1 });
const integer = new Intl.NumberFormat("zh-CN");
const date = new Intl.DateTimeFormat("zh-CN", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${integer.format(bytes)} B`;
  const power = Math.min(Math.floor(Math.log2(bytes) / 10), units.length - 1);
  return `${decimal.format(bytes / 1024 ** power)} ${units[power]}`;
}

export const formatInteger = (number: number) => integer.format(number);
export const formatDate = (ms: number) => ms > 0 ? date.format(ms) : "—";

export function homeRelative(path: string, home: string): string {
  if (!home) return path;
  if (path === home) return "~";
  return path.startsWith(`${home}/`) ? `~${path.slice(home.length)}` : path;
}

export function errorText(error: unknown): string {
  if (error instanceof Error) return error.message;
  return typeof error === "string" ? error : "操作未完成";
}
