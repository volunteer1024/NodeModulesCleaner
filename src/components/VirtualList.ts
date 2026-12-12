import { iconButton } from "../dom";
import { formatBytes, formatDate, formatInteger, homeRelative } from "../format";
import { t } from "../i18n";
import type { NodeModulesEntry } from "../api";

const ROW_HEIGHT = 52;
const BUFFER = 4;

interface Handlers {
  select: (path: string, checked: boolean) => void;
  reveal: (path: string) => void;
  remove: (entry: NodeModulesEntry) => void;
}

interface Row {
  element: HTMLDivElement;
  checkbox: HTMLInputElement;
  project: HTMLElement;
  path: HTMLSpanElement;
  size: HTMLSpanElement;
  status: HTMLSpanElement;
  sizeHint: HTMLSpanElement;
  date: HTMLTimeElement;
  reveal: HTMLButtonElement;
  remove: HTMLButtonElement;
  index: number;
  entry?: NodeModulesEntry;
}

export class VirtualList {
  private items: readonly NodeModulesEntry[] = [];
  private rows: Row[] = [];
  private selected: ReadonlySet<string> = new Set();
  private inaccessible = false;
  private home = "";
  private frame = 0;
  private first = -1;
  private last = -1;
  private tabPath: string | undefined;

  constructor(
    private scroll: HTMLElement,
    private content: HTMLElement,
    private handlers: Handlers,
  ) {
    this.scroll.addEventListener("scroll", () => this.schedule(), { passive: true });
    this.scroll.addEventListener("keydown", event => this.navigate(event));
    this.scroll.addEventListener("focusin", event => {
      const focused = this.rows.find(row => row.element.contains(event.target as Node));
      if (focused?.entry) {
        this.tabPath = focused.entry.path;
        this.updateTabStops();
      }
    });
    new ResizeObserver(() => this.schedule()).observe(this.scroll);
  }

  setHome(home: string) {
    this.home = home;
    this.refreshLanguage();
  }

  refreshLanguage() {
    this.first = -1;
    this.schedule();
  }

  setItems(items: readonly NodeModulesEntry[], fromStart = false) {
    this.items = items;
    this.content.style.height = `${items.length * ROW_HEIGHT}px`;
    if (fromStart) {
      this.scroll.scrollTop = 0;
      this.tabPath = undefined;
    }
    this.first = -1;
    this.schedule();
  }

  setSelection(selection: ReadonlySet<string>, inaccessible: boolean) {
    this.selected = selection;
    this.inaccessible = inaccessible;
    this.rows.forEach(row => this.updateSelection(row));
  }

  private navigate(event: KeyboardEvent) {
    if (!this.items.length || event.defaultPrevented || event.altKey || event.ctrlKey
      || event.metaKey || event.shiftKey || event.isComposing) return;
    const row = this.rows.find(candidate => candidate.element.contains(event.target as Node));
    const firstVisible = Math.min(this.items.length - 1, Math.floor(this.scroll.scrollTop / ROW_HEIGHT));
    const current = row?.index ?? firstVisible;

    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp":
      case "Home":
      case "End": {
        event.preventDefault();
        const index = event.key === "Home" ? 0
          : event.key === "End" ? this.items.length - 1
            : row ? current + (event.key === "ArrowDown" ? 1 : -1) : current;
        this.focusIndex(Math.min(this.items.length - 1, Math.max(0, index)));
        break;
      }
      case " ":
      case "Enter": {
        // Checkboxes and action buttons keep native keyboard activation.
        if (row?.element !== event.target) return;
        const item = this.items[current];
        if (!item) return;
        event.preventDefault();
        if (event.key === "Enter") this.handlers.reveal(item.path);
        else if (!this.inaccessible) this.handlers.select(item.path, !this.selected.has(item.path));
        break;
      }
    }
  }

  private focusIndex(index: number) {
    const top = index * ROW_HEIGHT;
    const bottom = top + ROW_HEIGHT;
    if (top < this.scroll.scrollTop) this.scroll.scrollTop = top;
    else if (bottom > this.scroll.scrollTop + this.scroll.clientHeight) {
      this.scroll.scrollTop = bottom - this.scroll.clientHeight;
    }
    this.render();
    this.rows.find(row => row.index === index)?.element.focus({ preventScroll: true });
  }

  private updateTabStops() {
    const anchor = this.rows.find(row => row.entry?.path === this.tabPath)
      ?? this.rows.find(row => row.index >= Math.floor(this.scroll.scrollTop / ROW_HEIGHT));
    for (const row of this.rows) {
      row.checkbox.tabIndex = row.reveal.tabIndex = row.remove.tabIndex = row === anchor ? 0 : -1;
    }
  }

  private schedule() {
    if (this.frame) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.render();
    });
  }

  private updateSelection(row: Row) {
    const checked = row.entry !== undefined && this.selected.has(row.entry.path);
    row.checkbox.checked = checked;
    row.element.classList.toggle("is-selected", checked);
    row.checkbox.disabled = this.inaccessible;
    row.remove.disabled = this.inaccessible;
    row.status.textContent = t(checked ? "rowSelected" : "rowUnselected");
  }

  private createRow(): Row {
    const element = document.createElement("div");
    element.className = "result-row";
    element.setAttribute("role", "listitem");
    element.tabIndex = -1;
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    const projectInfo = document.createElement("div");
    projectInfo.className = "project-info";
    const project = document.createElement("strong");
    const path = document.createElement("span");
    project.dir = "auto";
    path.dir = "ltr";
    const id = `result-${this.rows.length}`;
    project.id = `${id}-project`;
    path.id = `${id}-path`;
    projectInfo.append(project, path);
    const size = document.createElement("span");
    size.className = "row-size";
    size.dir = "ltr";
    size.id = `${id}-size`;
    const sizeHint = document.createElement("span");
    sizeHint.id = `${id}-size-hint`;
    sizeHint.hidden = true;
    checkbox.setAttribute("aria-describedby", [path.id, size.id, sizeHint.id].join(" "));
    element.setAttribute("aria-describedby", sizeHint.id);
    const date = document.createElement("time");
    date.className = "row-date modified-column";
    date.id = `${id}-date`;
    const status = document.createElement("span");
    status.className = "sr-only";
    status.id = `${id}-status`;
    element.setAttribute("aria-labelledby", [project.id, path.id, size.id, date.id, status.id].join(" "));
    const actions = document.createElement("div");
    actions.className = "row-actions";
    const reveal = iconButton("reveal", "");
    const remove = iconButton("trash", "");
    reveal.setAttribute("aria-describedby", path.id);
    remove.setAttribute("aria-describedby", path.id);
    actions.append(reveal, remove);
    element.append(checkbox, projectInfo, size, date, actions, status, sizeHint);
    const row: Row = { element, checkbox, project, path, size, date, reveal, remove, status, sizeHint, index: -1 };
    checkbox.addEventListener("change", () => {
      if (row.entry) this.handlers.select(row.entry.path, checkbox.checked);
    });
    reveal.addEventListener("click", () => {
      if (row.entry) this.handlers.reveal(row.entry.path);
    });
    remove.addEventListener("click", () => {
      if (row.entry) this.handlers.remove(row.entry);
    });
    this.content.append(element);
    return row;
  }

  private render() {
    const top = this.scroll.scrollTop;
    const first = Math.max(0, Math.floor(top / ROW_HEIGHT) - BUFFER);
    const last = Math.min(this.items.length, Math.ceil((top + this.scroll.clientHeight) / ROW_HEIGHT) + BUFFER);
    if (first === this.first && last === this.last) return;
    this.first = first;
    this.last = last;

    const focused = document.activeElement;
    const previousRow = this.rows.find(row => row.element.contains(focused));
    const previousPath = previousRow?.entry?.path;
    const focusTarget = focused === previousRow?.checkbox ? "checkbox"
      : focused === previousRow?.reveal ? "reveal"
      : focused === previousRow?.remove ? "remove" : "element";

    for (let offset = 0; offset < last - first; offset += 1) {
      const index = first + offset;
      const item = this.items[index];
      if (!item) continue;
      const row = this.rows[offset] ?? this.createRow();
      this.rows[offset] = row;
      row.entry = item;
      row.index = index;
      row.element.style.transform = `translateY(${index * ROW_HEIGHT}px)`;
      row.element.dataset.path = item.path;
      row.element.setAttribute("aria-setsize", String(this.items.length));
      row.element.setAttribute("aria-posinset", String(index + 1));
      row.project.textContent = item.project_name;
      row.path.textContent = homeRelative(item.path, this.home);
      row.path.title = item.path;
      row.size.textContent = `${item.size_incomplete ? "≥ " : ""}${formatBytes(item.size_bytes)}`;
      row.size.title = item.size_incomplete
        ? t("rowIncomplete")
        : t("rowFiles", { count: formatInteger(item.file_count) });
      row.sizeHint.textContent = row.size.title;
      row.date.textContent = formatDate(item.modified_ms);
      const project = item.project_name;
      row.checkbox.setAttribute("aria-label", t("rowSelect", { project }));
      row.reveal.title = t("rowReveal", { project });
      row.remove.title = t("rowDelete", { project });
      row.reveal.setAttribute("aria-label", row.reveal.title);
      row.remove.setAttribute("aria-label", row.remove.title);
      this.updateSelection(row);
    }

    while (this.rows.length > Math.max(0, last - first)) {
      this.rows.pop()?.element.remove();
    }
    this.updateTabStops();
    if (previousPath) {
      const nextRow = this.rows.find(row => row.entry?.path === previousPath);
      (nextRow?.[focusTarget] ?? this.scroll).focus({ preventScroll: true });
    }
  }
}
