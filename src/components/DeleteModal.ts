import { deleteNodeModules } from "../api";
import type { DeleteEvent, NodeModulesEntry } from "../api";
import { get } from "../dom";
import { errorText, formatBytes, formatInteger } from "../format";
import { t } from "../i18n";

type Outcome = Extract<DeleteEvent, { type: "Finished" }> | { type: "Interrupted"; error: unknown };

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
  private outcome?: Outcome;
  private failureMessages: { label: HTMLElement; error: string | null }[] = [];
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
      if (this.outcome) this.dialog.close();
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
      this.outcome = undefined;
      this.failureMessages = [];
    });
  }

  open(entries: readonly NodeModulesEntry[]) {
    if (!entries.length || this.dialog.open) return;
    this.returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    this.returnPath = this.returnFocus?.closest<HTMLElement>(".result-row")?.dataset.path;
    this.entries = entries;
    this.outcome = undefined;
    this.failureMessages = [];
    this.failureCount = 0;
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
      item.dir = "ltr";
      item.title = entry.path;
      item.textContent = entry.path;
      this.paths.append(item);
    }
    if (entries.length > MAX_PATHS) {
      this.paths.append(document.createElement("li"));
    }
    this.refreshLanguage();
    this.dialog.showModal();
  }

  refreshLanguage() {
    if (!this.entries.length) return;
    for (const { label, error } of this.failureMessages) {
      label.textContent = error ? errorText(error) : t("dialogFailed");
    }
    if (this.outcome) {
      this.renderOutcome(this.outcome);
    } else if (this.working) {
      this.title.textContent = t(this.permanent.checked ? "dialogDeleting" : "dialogTrashing");
      this.confirmButton.textContent = t("dialogWorking");
      this.renderProgress();
    } else {
      this.title.textContent = t("dialogConfirm");
      if (this.entries.length > MAX_PATHS && this.paths.lastElementChild) {
        this.paths.lastElementChild.textContent = t("dialogMore", {
          count: formatInteger(this.entries.length - MAX_PATHS),
        });
      }
      this.updateMode();
    }
  }

  private updateMode() {
    const estimated = formatBytes(this.entries.reduce((bytes, entry) => bytes + entry.size_bytes, 0));
    const lowerBound = this.entries.some(entry => entry.size_incomplete);
    this.summary.textContent = t(this.permanent.checked ? "dialogPermanentSummary" : "dialogTrashSummary", {
      count: formatInteger(this.entries.length),
      size: t(lowerBound ? "dialogMinimum" : "dialogApprox", { size: estimated }),
    });
    this.confirmButton.textContent = t(this.permanent.checked ? "dialogDeleteNow" : "dialogTrash");
    this.confirmButton.classList.toggle("button-danger", this.permanent.checked);
  }

  private renderProgress() {
    this.summary.textContent = t("dialogProcessed", {
      done: formatInteger(this.progress.value),
      total: formatInteger(this.progress.max),
    });
  }

  private async run() {
    if (this.working || this.outcome) return;
    this.working = true;
    this.onWork(true);
    const permanent = this.permanent.checked;
    this.refreshLanguage();
    this.confirmation.hidden = true;
    this.progressArea.hidden = false;
    this.cancelButton.hidden = true;
    this.confirmButton.disabled = true;
    this.currentPath.dir = "ltr";
    this.title.tabIndex = -1;
    this.title.focus({ preventScroll: true });

    try {
      await deleteNodeModules({ paths: this.entries.map(entry => entry.path), permanent }, event => this.handle(event));
    } catch (error) {
      if (!this.working) return;
      this.finish({ type: "Interrupted", error });
    }
  }

  private handle(event: DeleteEvent) {
    if (!this.working) return;
    switch (event.type) {
      case "Progress":
        this.progress.value = event.completed;
        this.renderProgress();
        this.currentPath.textContent = event.current_path;
        this.currentPath.title = event.current_path;
        break;
      case "ItemResult":
        if (event.success) this.onRemove(event.path);
        else this.recordFailure(event.path, event.error);
        break;
      case "Finished":
        this.progress.value = this.progress.max;
        this.finish(event);
        break;
    }
  }

  private recordFailure(path: string, error: string | null) {
    this.failureCount += 1;
    if (this.failureCount > MAX_FAILURES) return;
    const item = document.createElement("li");
    const directory = document.createElement("bdi");
    directory.dir = "ltr";
    directory.textContent = path;
    const label = document.createElement("span");
    label.textContent = error ? errorText(error) : t("dialogFailed");
    this.failureMessages.push({ label, error });
    item.append(directory, " · ", label);
    this.failures.hidden = false;
    this.failures.append(item);
  }

  private renderOutcome(result: Outcome) {
    if (result.type === "Interrupted") {
      this.title.textContent = t("dialogInterrupted");
      this.summary.textContent = errorText(result.error);
    } else {
      this.title.textContent = t(result.failed ? "dialogFinished" : "dialogComplete");
      const count = formatInteger(result.succeeded);
      const succeeded = result.permanent
        ? t("dialogDeleted", { count, size: formatBytes(result.freed_bytes) })
        : t("dialogTrashed", { count });
      this.summary.textContent = result.failed
        ? [succeeded, t("dialogFailedCount", { count: formatInteger(result.failed) })].join(" · ")
        : succeeded;
    }
    this.currentPath.removeAttribute("dir");
    this.currentPath.textContent = this.failureCount > MAX_FAILURES
      ? t("dialogMoreFailures", { count: formatInteger(this.failureCount - MAX_FAILURES) })
      : "";
    this.currentPath.title = "";
    this.confirmButton.textContent = t("dialogDone");
  }

  private finish(result: Outcome) {
    this.working = false;
    this.outcome = result;
    this.renderOutcome(result);
    this.confirmButton.disabled = false;
    this.confirmButton.classList.remove("button-danger");
    this.confirmButton.focus();
    this.onWork(false);
  }
}
