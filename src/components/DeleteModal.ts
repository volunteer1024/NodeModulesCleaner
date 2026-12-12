import { deleteNodeModules } from "../api";
import type { DeleteEvent, NodeModulesEntry } from "../api";
import { get } from "../dom";
import { errorText, formatBytes, formatInteger } from "../format";

const MAX_PATHS = 5;
const MAX_FAILURES = 8;

export class DeleteModal {
  private dialog = get<HTMLDialogElement>("delete-dialog");
  private title = get("delete-title");
  private summary = get("delete-summary");
  private confirmation = get("delete-confirmation");
  private paths = get<HTMLUListElement>("delete-paths");
  private permanent = get<HTMLInputElement>("delete-permanent");
  private trash = this.dialog.querySelector<HTMLInputElement>('input[value="trash"]')!;
  private progressArea = get("delete-progress-area");
  private progress = get<HTMLProgressElement>("delete-progress");
  private currentPath = get("delete-current-path");
  private failures = get<HTMLUListElement>("delete-failures");
  private cancelButton = get<HTMLButtonElement>("delete-cancel");
  private confirmButton = get<HTMLButtonElement>("delete-confirm");
  private entries: readonly NodeModulesEntry[] = [];
  private working = false;
  private finished = false;
  private failureCount = 0;
  private returnFocus: HTMLElement | null = null;
  private returnPath: string | undefined;

  constructor(
    private onWork: (working: boolean) => void,
    private onRemove: (path: string) => void,
  ) {
    this.permanent.addEventListener("change", () => this.updateMode());
    this.trash.addEventListener("change", () => this.updateMode());
    this.cancelButton.addEventListener("click", () => this.dialog.close());
    this.confirmButton.addEventListener("click", () => {
      if (this.finished) this.dialog.close();
      else void this.run();
    });
    this.dialog.addEventListener("cancel", event => {
      if (this.working) event.preventDefault();
    });
    this.dialog.addEventListener("close", () => {
      const original = this.returnFocus;
      const active = document.activeElement;
      if (active === original || active === document.body || this.dialog.contains(active)) {
        if (original?.isConnected && original.closest<HTMLElement>(".result-row")?.dataset.path === this.returnPath) {
          original.focus({ preventScroll: true });
          if (document.activeElement !== original) get("results-scroll").focus({ preventScroll: true });
        } else {
          get("results-scroll").focus({ preventScroll: true });
        }
      }
      this.returnFocus = null;
      this.returnPath = undefined;
      this.entries = [];
    });
  }

  open(entries: readonly NodeModulesEntry[]) {
    if (!entries.length || this.dialog.open) return;
    this.returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    this.returnPath = this.returnFocus?.closest<HTMLElement>(".result-row")?.dataset.path;
    this.entries = entries;
    this.finished = false;
    this.failureCount = 0;
    this.title.textContent = "确认清理";
    this.trash.checked = true;
    this.cancelButton.hidden = false;
    this.confirmButton.disabled = false;
    this.confirmButton.className = "button button-primary";
    this.confirmation.hidden = false;
    this.progressArea.hidden = true;
    this.failures.hidden = true;
    this.failures.replaceChildren();
    this.paths.replaceChildren();
    this.progress.max = entries.length;
    this.progress.value = 0;
    this.currentPath.textContent = "";
    for (const entry of entries.slice(0, MAX_PATHS)) {
      const item = document.createElement("li");
      item.title = entry.path;
      item.textContent = entry.path;
      this.paths.append(item);
    }
    if (entries.length > MAX_PATHS) {
      const extra = document.createElement("li");
      extra.textContent = `另有 ${formatInteger(entries.length - MAX_PATHS)} 个目录`;
      this.paths.append(extra);
    }
    this.updateMode();
    this.dialog.showModal();
  }

  private updateMode() {
    const estimated = formatBytes(this.entries.reduce((bytes, entry) => bytes + entry.size_bytes, 0));
    const lowerBound = this.entries.some(entry => entry.size_incomplete) ? "至少 " : "约 ";
    this.summary.textContent = this.permanent.checked
      ? `${formatInteger(this.entries.length)} 个目录，预计释放 ${lowerBound}${estimated}。`
      : `${formatInteger(this.entries.length)} 个目录，估算占用 ${lowerBound}${estimated}。`;
    this.confirmButton.textContent = this.permanent.checked ? "确认直接永久删除" : "移到废纸篓";
    this.confirmButton.classList.toggle("button-danger", this.permanent.checked);
  }

  private async run() {
    if (this.working || this.finished) return;
    this.working = true;
    this.onWork(true);
    const permanent = this.permanent.checked;
    this.title.textContent = permanent ? "正在永久删除" : "正在移到废纸篓";
    this.summary.textContent = `0 / ${formatInteger(this.entries.length)} 个目录`;
    this.confirmation.hidden = true;
    this.progressArea.hidden = false;
    this.cancelButton.hidden = true;
    this.confirmButton.disabled = true;
    this.confirmButton.textContent = "处理中…";
    this.title.tabIndex = -1;
    this.title.focus({ preventScroll: true });

    try {
      await deleteNodeModules({ paths: this.entries.map(entry => entry.path), permanent }, event => this.handle(event));
    } catch (error) {
      if (!this.working) return;
      this.title.textContent = "清理中断";
      this.summary.textContent = errorText(error);
      this.finish();
    }
  }

  private handle(event: DeleteEvent) {
    if (!this.working) return;
    switch (event.type) {
      case "Progress":
        this.progress.value = event.completed;
        this.summary.textContent = `${formatInteger(event.completed)} / ${formatInteger(event.total)} 个目录`;
        this.currentPath.textContent = event.current_path;
        this.currentPath.title = event.current_path;
        break;
      case "ItemResult":
        if (event.success) this.onRemove(event.path);
        else this.recordFailure(event.path, event.error ?? "清理失败");
        break;
      case "Finished": {
        this.progress.value = this.progress.max;
        this.title.textContent = event.failed ? "清理已结束" : "清理完成";
        const succeeded = event.permanent
          ? `已永久删除 ${formatInteger(event.succeeded)} 个目录，释放空间估算为 ${formatBytes(event.freed_bytes)}`
          : `已移到废纸篓 ${formatInteger(event.succeeded)} 个目录`;
        this.summary.textContent = `${succeeded}${event.failed ? `，失败 ${formatInteger(event.failed)} 个` : ""}。`;
        this.finish();
        break;
      }
    }
  }

  private recordFailure(path: string, error: string) {
    this.failureCount += 1;
    if (this.failureCount > MAX_FAILURES) return;
    const item = document.createElement("li");
    item.title = path;
    item.textContent = `${path}　${error}`;
    this.failures.hidden = false;
    this.failures.append(item);
  }

  private finish() {
    this.working = false;
    this.finished = true;
    this.currentPath.textContent = this.failureCount > MAX_FAILURES
      ? `另有 ${formatInteger(this.failureCount - MAX_FAILURES)} 项失败`
      : "";
    this.currentPath.title = "";
    this.confirmButton.textContent = "完成";
    this.confirmButton.disabled = false;
    this.confirmButton.classList.remove("button-danger");
    this.confirmButton.focus();
    this.onWork(false);
  }
}
