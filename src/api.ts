import { Channel, invoke, isTauri } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { getCurrentWebviewWindow } from "@tauri-apps/api/webviewWindow";
import { open } from "@tauri-apps/plugin-dialog";

export type Appearance = "system" | "light" | "dark";

export type MenuAction =
  | "settings"
  | "scan-view"
  | "choose"
  | "path"
  | "find"
  | "scan-targets"
  | "scan-home"
  | "select-all";

export interface ScanOptions {
  roots: string[];
  include_library: boolean;
  include_tool_caches: boolean;
  include_hidden: boolean;
  respect_default_excludes: boolean;
}

export interface NodeModulesEntry {
  id: number;
  path: string;
  project_name: string;
  parent_dir: string;
  size_bytes: number;
  size_incomplete: boolean;
  file_count: number;
  modified_ms: number;
}

interface ScanCounts { scanned_dirs: number; skipped_dirs: number; unreadable_dirs: number }

export type ScanEvent =
  | { type: "Started" }
  | ({ type: "Batch"; items: NodeModulesEntry[] } & ScanCounts)
  | ({ type: "Progress"; current_dir: string } & ScanCounts)
  | ({
    type: "Finished";
    total_items: number;
    total_bytes: number;
    skipped_samples: string[];
    duration_ms: number;
    cancelled: boolean;
  } & ScanCounts);

export interface DeleteRequest { paths: string[]; permanent: boolean }

export type DeleteEvent =
  | { type: "Progress"; completed: number; total: number; current_path: string; freed_bytes: number }
  | { type: "ItemResult"; path: string; success: boolean; error: string | null }
  | { type: "Finished"; succeeded: number; failed: number; freed_bytes: number; permanent: boolean };

export interface InvalidPath { path: string; error: string }
interface PathValidation { valid: string[]; invalid: InvalidPath[] }
interface DefaultInfo { home_dir: string; default_root: string }

export { isTauri };

export const getDefaultInfo = () => invoke<DefaultInfo>("get_default_info");
export const validatePaths = (paths: string[]) => invoke<PathValidation>("validate_paths", { paths });
export const cancelScan = () => invoke<void>("cancel_scan");
export const revealInFinder = (path: string) => invoke<void>("reveal_in_finder", { path });
export const setAppearance = (theme: Appearance) => invoke<void>("set_appearance", { theme });
export const observeMenu = (handle: (action: MenuAction) => void) =>
  listen<MenuAction>("nodeclean-menu", ({ payload }) => handle(payload));

export async function chooseFolders(): Promise<string[]> {
  return await open({ directory: true, multiple: true, title: "选择扫描文件夹" }) ?? [];
}

export function observeDragDrop(callback: Parameters<ReturnType<typeof getCurrentWebviewWindow>["onDragDropEvent"]>[0]) {
  return getCurrentWebviewWindow().onDragDropEvent(callback);
}

export function startScan(options: ScanOptions, handle: (event: ScanEvent) => void) {
  return invoke<void>("start_scan", { options, onEvent: new Channel(handle) });
}

export function deleteNodeModules(request: DeleteRequest, handle: (event: DeleteEvent) => void) {
  return invoke<void>("delete_node_modules", { request, onEvent: new Channel(handle) });
}
