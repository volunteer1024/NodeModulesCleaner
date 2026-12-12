import "./styles.css";
import * as api from "./api";
import type { InvalidPath, MenuAction, NodeModulesEntry, ScanEvent, SkippedSample } from "./api";
import { DeleteModal } from "./components/DeleteModal";
import { VirtualList } from "./components/VirtualList";
import { get, icon, iconButton } from "./dom";
import { errorText, formatBytes, formatInteger, formats, homeRelative, refreshFormats } from "./format";
import { applyLanguage, locale, skippedReason, t, type MessageKey } from "./i18n";
import { initPreferences } from "./preferences";

const openScan = get<HTMLButtonElement>("open-scan");
const openSettings = get<HTMLButtonElement>("open-settings");
const mainContent = get("main-content");
const scanPage = get("scan-page");
const settingsPage = get("settings-page");
const scanHeading = get("scan-heading");
const settingsHeading = get("settings-heading");
const resultsAnnouncement = get("results-announcement");
const resultsScroll = get("results-scroll");

const homeScan = get<HTMLButtonElement>("home-scan");
const homeScanLabel = get("home-scan-label");
const homeScanIcon = document.querySelector<SVGUseElement>("#home-scan-icon")!;
const homeAdd = get<HTMLButtonElement>("home-add");
const pathInput = get<HTMLInputElement>("path-input");
const choose = get<HTMLButtonElement>("choose-folders");
const targetList = get("target-list");
const targetNote = get("target-note");
const targetScan = get<HTMLButtonElement>("target-scan");
const scopeOptions = get<HTMLDetailsElement>("scope-options");
const scopeSummary = scopeOptions.querySelector("summary");
const targetScanLabel = document.getElementById("target-scan-label");
const skipLibrary = get<HTMLInputElement>("skip-library");
const skipCaches = get<HTMLInputElement>("skip-caches");
const includeHidden = get<HTMLInputElement>("include-hidden");

const resultSearch = get<HTMLInputElement>("result-search");
const resultSort = get<HTMLSelectElement>("result-sort");
const all = get<HTMLInputElement>("select-all");
const selectOld = get<HTMLButtonElement>("select-old");
const deleteSelected = get<HTMLButtonElement>("delete-selected");
const selectionCount = get("selection-count");
const viewCount = get("view-count");
const empty = get("empty-state");
const emptyTitle = get("empty-title");
const emptyDescription = get("empty-description");
const emptyIcon = document.querySelector<SVGUseElement>("#empty-icon")!;

const activity = get("activity");
const activityText = get("activity-text");
const metricScanned = get("metric-scanned");
const metricFound = get("metric-found");
const metricSize = get("metric-size");
const metricSkipped = get("metric-skipped");
const skippedButton = get<HTMLButtonElement>("skipped-button");
const skippedDialog = get<HTMLDialogElement>("skipped-dialog");
const skippedDescription = get("skipped-description");
const skippedList = get("skipped-list");
const overlay = get("drop-overlay");
const toast = get("toast");

const entries = new Map<string, NodeModulesEntry>();
const selected = new Set<string>();
let activityKey: MessageKey = "ready";
let durationMs: number | undefined;
const native = api.isTauri();
const month = 30 * 24 * 60 * 60 * 1000;
const menuShortcuts: Partial<Record<string, MenuAction>> = {
  ",": "settings",
  "1": "scan-view",
  o: "choose",
  l: "path",
  f: "find",
  r: "scan-targets",
  a: "select-all",
};

let home = "";
let defaultRoot = "~";
let targets = [defaultRoot];
let replacePlaceholder = true;
let validating = false;
let choosing = false;
let scanning = false;
let stopping = false;
let deleting = false;
let scanned = false;
let scanNumber = 0;
let scanFailed = false;
let cancelled = false;
let toastTimer = 0;
let announcementTimer = 0;
let resultsFrame = 0;
let bytes = 0;
let incomplete = 0;
let scannedDirs = 0;
let skippedDirs = 0;
let unreadableDirs = 0;
let skippedSamples: SkippedSample[] = [];
let currentDir = "";
let visible: NodeModulesEntry[] = [];
let scanFocus: HTMLElement | null = null;
let scanScrollTop = 0;
let menuListening = false;

const virtualList = new VirtualList(resultsScroll, get("rows"), {
  select(path, checked) {
    if (checked) selected.add(path);
    else selected.delete(path);
    updateSelection();
  },
  reveal(path) {
    if (requireNative()) void api.revealInFinder(path).catch(error => showToast(errorText(error)));
  },
  remove(entry) {
    if (!scanning && !deleting) modal.open([entry]);
  },
});

function showPage(page: "scan" | "settings", restore = false) {
  if (document.querySelector("dialog[open]")) return;
  const settings = page === "settings";
  if (settings === !settingsPage.hidden) {
    if (settings) settingsHeading.focus();
    return;
  }
  const active = document.activeElement;
  if (settings) {
    scanScrollTop = mainContent.scrollTop;
    if (active instanceof HTMLElement) scanFocus = scopeOptions.contains(active) ? scopeSummary : active;
    scopeOptions.open = false;
  }
  scanPage.hidden = settings;
  settingsPage.hidden = !settings;
  mainContent.scrollTop = !settings && restore ? scanScrollTop : 0;
  (settings ? openScan : openSettings).removeAttribute("aria-current");
  (settings ? openSettings : openScan).setAttribute("aria-current", "page");
  if (settings) settingsHeading.focus({ preventScroll: true });
  else {
    if (restore && scanFocus?.isConnected) scanFocus.focus({ preventScroll: true });
    if (document.activeElement === settingsHeading || document.activeElement === document.body || !restore) {
      scanHeading.focus();
    }
    scanFocus = null;
  }
}

const modal = new DeleteModal(
  working => {
    deleting = working;
    setActivity(working ? "busy" : "done", working ? "cleaning" : "cleaned");
    syncControls();
  },
  path => {
    const entry = entries.get(path);
    if (!entry) return;
    entries.delete(path);
    selected.delete(path);
    bytes -= entry.size_bytes;
    if (entry.size_incomplete) incomplete -= 1;
    scheduleResults();
  },
);

function showToast(message: string) {
  toast.textContent = message;
  toast.hidden = false;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => { toast.hidden = true; }, 4500);
}

function requireNative() {
  if (!native) showToast(t("nativeOnly"));
  return native;
}

function renderActivity() {
  const message = t(activityKey);
  if (activityText.textContent !== message) activityText.textContent = message;
  activity.title = durationMs == null ? "" : t("duration", { seconds: formats.decimal.format(durationMs / 1000) });
}

function setActivity(state: "busy" | "done" | "error", key: MessageKey, duration?: number) {
  activity.dataset.state = state;
  activityKey = key;
  durationMs = duration;
  renderActivity();
}

function syncControls() {
  const busyTargets = choosing || validating || deleting;
  const homeOnly = targets.length === 1 && isHome(targets[0] ?? "");
  const previousStage = scanPage.dataset.stage;
  const stage = scanning ? "scanning" : scanned ? "results" : "ready";
  const active = document.activeElement;
  scanPage.dataset.stage = stage;
  scanPage.dataset.scope = homeOnly ? "home" : "custom";
  homeScan.disabled = !scanning && busyTargets;
  if (stopping) homeScan.setAttribute("aria-disabled", "true");
  else homeScan.removeAttribute("aria-disabled");
  homeScanLabel.textContent = t(stopping ? "stopping" : scanning ? "stop" : "scanHome");
  homeScanIcon.setAttribute("href", scanning ? "#icon-stop" : "#icon-scan");
  choose.disabled = busyTargets;
  pathInput.disabled = busyTargets;
  homeAdd.disabled = busyTargets || targets.some(isHome);
  targetScan.disabled = busyTargets || targets.length === 0 || scanning;
  if (targetScanLabel) targetScanLabel.textContent = t(homeOnly ? "scanHome" : "start");
  resultsScroll.setAttribute("aria-busy", String(scanning));
  if (!scanPage.hidden && stage !== previousStage) {
    if (stage === "scanning" && active === targetScan) homeScan.focus({ preventScroll: true });
    else if (previousStage === "scanning" && active === homeScan) {
      const next = targetScan.disabled ? choose : targetScan;
      next.focus({ preventScroll: true });
    }
  }
  updateSelection();
}

function isHome(path: string) {
  return path === defaultRoot || (home !== "" && path === home);
}

function renderTargets() {
  targetList.replaceChildren();
  for (const path of targets) {
    const item = document.createElement("li");
    item.className = "target-chip";
    item.title = isHome(path) ? home || defaultRoot : path;
    const label = document.createElement("span");
    label.className = "target-chip-label";
    if (!isHome(path)) label.dir = "ltr";
    label.textContent = isHome(path) ? t("home") : homeRelative(path, home);
    const remove = iconButton("close", t("remove", { path: label.textContent }));
    remove.addEventListener("click", () => {
      replacePlaceholder = false;
      targets = targets.filter(target => target !== path);
      renderTargets();
      (targetList.querySelector("button") ?? choose).focus();
    });
    item.append(icon(isHome(path) ? "home" : "folder"), label, remove);
    targetList.append(item);
  }
  syncControls();
}

function addHome() {
  replacePlaceholder = false;
  if (!targets.some(isHome)) {
    targets.unshift(defaultRoot);
    renderTargets();
  }
}

function showPathErrors(invalid: InvalidPath[]) {
  targetNote.hidden = invalid.length === 0;
  const messages = invalid.map(({ path, error }) => `\u2066${path}\u2069 — ${errorText(error)}`);
  targetNote.textContent = messages.join("\n");
  targetNote.title = targetNote.textContent;
}

async function addTargets(paths: string[], replaceAll: boolean) {
  if (!paths.length || !requireNative() || deleting || validating) return false;
  validating = true;
  syncControls();
  try {
    const { valid, invalid } = await api.validatePaths(paths);
    showPathErrors(invalid);
    if (!valid.length) return false;
    if (replacePlaceholder || replaceAll) targets = [];
    replacePlaceholder = false;
    for (const path of valid) {
      const root = isHome(path) ? defaultRoot : path;
      if (!targets.includes(root)) targets.push(root);
    }
    renderTargets();
    return true;
  } catch (error) {
    showToast(errorText(error));
    return false;
  } finally {
    validating = false;
    syncControls();
  }
}

function updateMetrics() {
  metricScanned.textContent = formatInteger(scannedDirs);
  metricFound.textContent = formatInteger(entries.size);
  metricSize.textContent = `${incomplete ? "≥ " : ""}${formatBytes(Math.max(0, bytes))}`;
  metricSkipped.textContent = formatInteger(skippedDirs);
  skippedButton.disabled = skippedDirs === 0;
  skippedButton.title = unreadableDirs ? t("unreadable", { count: formatInteger(unreadableDirs) }) : t("skippedHint");
}

function updateSelection() {
  scanPage.dataset.hasResults = String(entries.size > 0);
  const selectedVisible = visible.reduce((count, entry) => count + Number(selected.has(entry.path)), 0);
  const blocked = scanning || deleting;
  all.disabled = !visible.length || blocked;
  all.checked = visible.length > 0 && visible.length === selectedVisible;
  all.indeterminate = selectedVisible > 0 && selectedVisible < visible.length;
  const old = Date.now() - month;
  selectOld.disabled = blocked || !visible.some(entry => entry.modified_ms > 0 && entry.modified_ms <= old && !selected.has(entry.path));
  deleteSelected.disabled = blocked || selected.size === 0;
  const hiddenCount = selected.size - selectedVisible;
  const summary = t(hiddenCount ? "selectedHidden" : "selected", {
    count: formatInteger(selected.size),
    hidden: formatInteger(hiddenCount),
  });
  if (selectionCount.textContent !== summary) selectionCount.textContent = summary;
  selectionCount.title = summary;
  virtualList.setSelection(selected, blocked);
}

function refreshResults(fromStart = false) {
  const query = resultSearch.value.trim().toLocaleLowerCase(locale);
  visible = [...entries.values()].filter(entry => !query
    || entry.project_name.toLocaleLowerCase(locale).includes(query)
    || entry.path.toLocaleLowerCase(locale).includes(query)
    || (query.startsWith("~") && homeRelative(entry.path, home).toLocaleLowerCase(locale).includes(query)));
  const byPath = (left: NodeModulesEntry, right: NodeModulesEntry) => formats.collator.compare(left.path, right.path);
  if (resultSort.value === "path") visible.sort(byPath);
  else if (resultSort.value === "modified") visible.sort((left, right) => right.modified_ms - left.modified_ms || byPath(left, right));
  else visible.sort((left, right) => right.size_bytes - left.size_bytes || byPath(left, right));
  virtualList.setItems(visible, fromStart);
  updateSelection();
  viewCount.textContent = query
    ? `${formatInteger(visible.length)} / ${formatInteger(entries.size)}`
    : currentDir && scanning ? homeRelative(currentDir, home) : "";
  viewCount.title = scanning ? currentDir : "";
  empty.hidden = visible.length > 0;
  if (visible.length > 0) return;
  if (query && entries.size) {
    emptyIcon.setAttribute("href", "#icon-search");
    emptyTitle.textContent = t("noMatch");
    emptyDescription.textContent = t("noMatchHint");
  } else if (scanning) {
    emptyIcon.setAttribute("href", "#icon-scan");
    emptyTitle.textContent = t("finding");
    emptyDescription.textContent = t("findingHint");
  } else if (scanFailed) {
    emptyIcon.setAttribute("href", "#icon-info");
    emptyTitle.textContent = t("incomplete");
    emptyDescription.textContent = t("checkAccess");
  } else if (scanned) {
    emptyIcon.setAttribute("href", "#icon-folder-open");
    emptyTitle.textContent = cancelled ? t("stopped") : t("noFolders");
    emptyDescription.textContent = cancelled ? t("retry") : t("tryOther");
  } else {
    emptyIcon.setAttribute("href", "#icon-scan");
    emptyTitle.textContent = t("waiting");
    emptyDescription.textContent = t("waitingHint");
  }
}

function announceResults(message: string, delay = 0) {
  window.clearTimeout(announcementTimer);
  if (delay) announcementTimer = window.setTimeout(() => { resultsAnnouncement.textContent = message; }, delay);
  else resultsAnnouncement.textContent = message;
}

function scheduleResults() {
  if (resultsFrame) return;
  resultsFrame = requestAnimationFrame(() => {
    resultsFrame = 0;
    refreshResults();
    updateMetrics();
  });
}

function scanEvent(event: ScanEvent) {
  if (event.type === "Started") {
    if (stopping) void requestStop();
    return;
  }
  scannedDirs = event.scanned_dirs;
  skippedDirs = event.skipped_dirs;
  unreadableDirs = event.unreadable_dirs;
  switch (event.type) {
    case "Batch":
      for (const item of event.items) {
        if (entries.has(item.path)) continue;
        entries.set(item.path, item);
        bytes += item.size_bytes;
        if (item.size_incomplete) incomplete += 1;
      }
      break;
    case "Progress":
      currentDir = event.current_dir;
      break;
    case "Finished":
      cancelled = event.cancelled;
      skippedSamples = event.skipped_samples;
      scanning = false;
      stopping = false;
      setActivity("done", cancelled ? "stopped" : "complete", event.duration_ms);
      syncControls();
      announceResults(t("foundCount", { count: formatInteger(entries.size) }));
      break;
  }
  scheduleResults();
}

async function scan(roots: string[]) {
  if (!roots.length || deleting || !requireNative()) return;
  const focusWasInScope = scopeOptions.open && scopeOptions.contains(document.activeElement);
  scopeOptions.open = false;
  window.clearTimeout(toastTimer);
  toast.hidden = true;
  const id = ++scanNumber;
  scanning = true;
  scanned = true;
  stopping = false;
  scanFailed = false;
  cancelled = false;
  bytes = 0;
  incomplete = 0;
  scannedDirs = 0;
  skippedDirs = 0;
  unreadableDirs = 0;
  currentDir = "";
  skippedSamples = [];
  entries.clear();
  selected.clear();
  resultSearch.value = "";
  announceResults("");
  setActivity("busy", "scanning");
  refreshResults(true);
  updateMetrics();
  syncControls();
  if (focusWasInScope && !scanPage.hidden) homeScan.focus({ preventScroll: true });

  try {
    await api.startScan({
      roots,
      include_library: !skipLibrary.checked,
      include_tool_caches: !skipCaches.checked,
      include_hidden: includeHidden.checked,
      respect_default_excludes: true,
    }, event => {
      if (id === scanNumber) scanEvent(event);
    });
  } catch (error) {
    if (id !== scanNumber) return;
    scanning = false;
    stopping = false;
    scanFailed = true;
    setActivity("error", "scanError");
    showToast(errorText(error));
    syncControls();
    scheduleResults();
  }
}

async function handleHomeScan() {
  if (stopping || deleting || (!scanning && (choosing || validating))) return;
  if (!requireNative()) return;
  if (!scanning) {
    if (!targets.some(isHome)) addHome();
    await scan([defaultRoot]);
    return;
  }
  stopping = true;
  syncControls();
  await requestStop();
}

async function requestStop() {
  const id = scanNumber;
  try {
    await api.cancelScan();
  } catch (error) {
    if (id !== scanNumber) return;
    stopping = false;
    syncControls();
    showToast(errorText(error));
  }
}

function isEditing(element: Element | null): boolean {
  if (!(element instanceof HTMLElement)) return false;
  return element.isContentEditable || element.matches('input[type="text"], input[type="search"], textarea, select');
}

function selectVisible() {
  if (!settingsPage.hidden || all.disabled) return;
  for (const entry of visible) selected.add(entry.path);
  updateSelection();
}

function dispatchMenu(action: MenuAction) {
  if (document.querySelector("dialog[open]") || choosing) return;
  switch (action) {
    case "settings":
      showPage("settings");
      return;
    case "scan-view":
      showPage("scan", true);
      return;
    case "select-all": {
      const active = document.activeElement;
      if (active instanceof HTMLTextAreaElement
        || active instanceof HTMLInputElement && (active.type === "text" || active.type === "search")) {
        active.select();
      } else if (!isEditing(active)) selectVisible();
      return;
    }
    case "choose":
      showPage("scan");
      scopeOptions.open = false;
      choose.click();
      return;
    case "path":
      showPage("scan");
      scopeOptions.open = true;
      pathInput.focus();
      pathInput.select();
      return;
    case "find":
      showPage("scan");
      if (entries.size === 0) {
        showToast(scanned ? t("nothingToSearch") : t("searchAfter"));
        return;
      }
      resultSearch.focus();
      resultSearch.select();
      return;
    case "scan-targets":
      showPage("scan");
      targetScan.click();
      return;
    case "scan-home":
      showPage("scan");
      if (!scanning) void handleHomeScan();
      return;
  }
}

function handleShortcut(event: KeyboardEvent) {
  if (event.defaultPrevented || event.isComposing || event.repeat || choosing
    || document.querySelector("dialog[open]")) return;
  if (event.key === "Escape" && !event.metaKey && !event.altKey && !event.ctrlKey) {
    if (!settingsPage.hidden) {
      event.preventDefault();
      showPage("scan", true);
    } else if (scopeOptions.open && scopeOptions.contains(document.activeElement)) {
      event.preventDefault();
      scopeOptions.open = false;
      scopeSummary?.focus();
    } else if (scanning && !stopping) {
      event.preventDefault();
      void handleHomeScan();
    }
    return;
  }
  if (!event.metaKey || event.altKey || event.ctrlKey) return;
  const editing = isEditing(document.activeElement);
  const key = event.key.toLowerCase();
  if (key === "backspace" && !event.shiftKey && !editing && settingsPage.hidden && !deleteSelected.disabled) {
    event.preventDefault();
    deleteSelected.click();
    return;
  }
  if (menuListening) return;
  if (key === "a" && (editing || !settingsPage.hidden || all.disabled)) return;
  const action: MenuAction | undefined = event.shiftKey
    ? key === "r" ? "scan-home" : undefined
    : menuShortcuts[key];
  if (action) {
    event.preventDefault();
    dispatchMenu(action);
  }
}

get<HTMLFormElement>("path-form").addEventListener("submit", async event => {
  event.preventDefault();
  const path = pathInput.value.trim();
  if (!path) return;
  if (await addTargets([path], false)) pathInput.value = "";
  if (settingsPage.hidden && document.activeElement === document.body) pathInput.focus();
});

openScan.addEventListener("click", () => showPage("scan"));
openSettings.addEventListener("click", () => showPage("settings"));
document.addEventListener("pointerdown", ({ target }) => {
  if (scopeOptions.open && target instanceof Node && !scopeOptions.contains(target)) scopeOptions.open = false;
});
scopeOptions.addEventListener("focusout", ({ relatedTarget }) => {
  if (scopeOptions.open && relatedTarget instanceof Node && !scopeOptions.contains(relatedTarget)) {
    scopeOptions.open = false;
  }
});
window.addEventListener("keydown", handleShortcut);
homeAdd.addEventListener("click", addHome);
homeScan.addEventListener("click", () => void handleHomeScan());
targetScan.addEventListener("click", () => void scan([...targets]));

choose.addEventListener("click", async () => {
  if (!requireNative()) return;
  const returnFocus = document.activeElement;
  choosing = true;
  syncControls();
  try {
    const folders = await api.chooseFolders(t("pickerTitle"));
    await addTargets(folders, false);
  } catch (error) {
    showToast(errorText(error));
  } finally {
    choosing = false;
    syncControls();
    if (document.activeElement === document.body && !scanPage.hidden) {
      if (returnFocus instanceof HTMLElement && returnFocus !== document.body && returnFocus.isConnected) {
        returnFocus.focus({ preventScroll: true });
      } else {
        choose.focus({ preventScroll: true });
      }
    }
  }
});

resultSearch.addEventListener("input", () => {
  refreshResults(true);
  announceResults(t("visibleCount", { count: formatInteger(visible.length) }), 180);
});
resultSort.addEventListener("change", () => refreshResults(true));
all.addEventListener("change", () => {
  for (const entry of visible) {
    if (all.checked) selected.add(entry.path);
    else selected.delete(entry.path);
  }
  updateSelection();
});
selectOld.addEventListener("click", () => {
  const cutoff = Date.now() - month;
  for (const entry of visible) {
    if (entry.modified_ms > 0 && entry.modified_ms <= cutoff) selected.add(entry.path);
  }
  updateSelection();
});
deleteSelected.addEventListener("click", () => {
  if (scanning || deleting) return;
  modal.open([...entries.values()].filter(entry => selected.has(entry.path)));
});

get("close-skipped").addEventListener("click", () => skippedDialog.close());
function renderSkipped() {
  skippedDescription.textContent = t("skippedSummary", {
    count: formatInteger(skippedDirs),
    unreadable: formatInteger(unreadableDirs),
  }) + (skippedSamples.length ? " " + t("samples") : "");
  const nodes = skippedSamples.map(({ path, reason, code }) => {
    const item = document.createElement("li");
    const directory = document.createElement("bdi");
    directory.dir = "ltr";
    directory.textContent = homeRelative(path, home);
    directory.title = path;
    const detail = document.createElement("span");
    detail.textContent = skippedReason(reason) + (code == null ? "" : ` (${code})`);
    item.append(directory, " — ", detail);
    return item;
  });
  skippedList.replaceChildren(...nodes);
  skippedList.hidden = nodes.length === 0;
}
skippedButton.addEventListener("click", () => {
  renderSkipped();
  skippedDialog.showModal();
});

initPreferences(theme => {
  if (native) void api.setAppearance(theme).catch(error => showToast(errorText(error)));
}, setting => {
  applyLanguage(setting);
  refreshFormats();
  if (native) void api.setLanguage(locale).catch(error => showToast(errorText(error)));
  // Keep the current scan, filters, selections and focus when the language changes.
  const focused = document.activeElement;
  const chipIndex = [...targetList.querySelectorAll("button")].findIndex(button => button === focused);
  toast.hidden = true;
  showPathErrors([]);
  announceResults("");
  renderActivity();
  renderTargets();
  if (chipIndex >= 0) targetList.querySelectorAll("button")[chipIndex]?.focus({ preventScroll: true });
  refreshResults();
  updateMetrics();
  virtualList.refreshLanguage();
  modal.refreshLanguage();
  if (skippedDialog.open) renderSkipped();
});
if (native) {
  void api.observeMenu(dispatchMenu).then(() => { menuListening = true; })
    .catch(error => showToast(errorText(error)));
  void api.getDefaultInfo().then(info => {
    home = info.home_dir.replace(/\/$/, "");
    defaultRoot = info.default_root;
    virtualList.setHome(home);
    renderTargets();
  }).catch(error => showToast(errorText(error)));
  void api.observeDragDrop(({ payload }) => {
    if (payload.type === "leave") {
      overlay.hidden = true;
      return;
    }
    if (deleting || document.querySelector("dialog[open]")) {
      overlay.hidden = true;
      return;
    }
    if (payload.type === "enter" || payload.type === "over") {
      overlay.hidden = false;
      return;
    }
    if (payload.type === "drop") {
      overlay.hidden = true;
      void addTargets(payload.paths, payload.paths.length === 1).then(changed => {
        if (!changed) return;
        showPage("scan");
        return scan([...targets]);
      });
    }
  }).catch(error => showToast(errorText(error)));
}
