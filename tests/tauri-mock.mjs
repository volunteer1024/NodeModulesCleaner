// Runs inside Chromium before the app loads. All scan and cleanup events are synthetic.
export function mockTauri() {
  const callbacks = new Map();
  const projects = ["alpha", "alpha-docs", "beta"];
  const items = projects.map((name, id) => ({
    id,
    path: `/fixture/${name}/node_modules`,
    parent_dir: `/fixture/${name}`,
    project_name: name,
    size_bytes: (projects.length - id) * 1024,
    size_incomplete: false,
    file_count: 12,
    modified_ms: Date.now() - 40 * 86400000,
  }));
  const counts = { scanned_dirs: 24, skipped_dirs: 1, unreadable_dirs: 1 };
  let nextId = 0;
  window.isTauri = true;
  window.mock = { deletions: [], unexpected: [] };
  window.__TAURI_INTERNALS__ = {
    metadata: { currentWindow: { label: "main" }, currentWebview: { label: "main", windowLabel: "main" } },
    transformCallback(callback) {
      callbacks.set(++nextId, callback);
      return nextId;
    },
    unregisterCallback(id) { callbacks.delete(id); },
    async invoke(command, args) {
      let index = 0;
      const send = message => callbacks.get(args.onEvent.id)({ index: index++, message });
      switch (command) {
        case "plugin:event|listen":
          return args.handler;
        case "set_language":
          window.mock.language = args.language;
          return;
        case "set_appearance":
          return;
        case "get_default_info":
          return { home_dir: "/fixture", default_root: "~" };
        case "start_scan":
          send({ type: "Started" });
          send({ type: "Batch", items, ...counts });
          send({
            type: "Finished", ...counts, total_items: items.length, total_bytes: 6144,
            skipped_samples: [{ path: "/fixture/private", reason: "permission_denied", code: 13 }],
            duration_ms: 400, cancelled: false,
          });
          return;
        case "delete_node_modules": {
          window.mock.deletions.push(args.request);
          const { paths, permanent } = args.request;
          for (const path of paths) send({ type: "ItemResult", path, success: true, error: null });
          send({ type: "Finished", succeeded: paths.length, failed: 0, freed_bytes: 0, permanent });
          return;
        }
        default:
          window.mock.unexpected.push(command);
          throw new Error(`Unexpected Tauri command: ${command}`);
      }
    },
  };
}
