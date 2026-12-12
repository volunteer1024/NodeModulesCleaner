# Contributing to NodeModulesCleaner

[简体中文](../CONTRIBUTING.md) · English · [Project overview](README.en.md)

## Share feedback

Choose a bug report, feature request, translation correction or accessibility issue in the [issue forms](https://github.com/volunteer1024/NodeModulesCleaner/issues/new/choose). Write in any language. For a translation correction, the page, current text and your suggestion are enough. No development setup is needed.

Remove real paths, project names and account details from public posts. For possible unauthorized access, unintended deletion or data exposure, follow the [private reporting instructions](SECURITY.en.md).

## Set up a development environment

On a Mac, install Xcode Command Line Tools, stable Rust with rustfmt and Clippy, Node.js 24 and the pnpm version specified by `packageManager` in [package.json](../package.json). Fork the repository and branch from the latest `main`. Run these commands at the repository root.

```sh
pnpm install --frozen-lockfile
pnpm tauri dev
```

The frontend lives in [src](../src). Scanning, path validation and cleanup live in [src-tauri/src](../src-tauri/src). Use temporary directories and fictional projects for filesystem tests. For cleanup changes, cover cancellation, changed paths and symbolic links. Preserve the review step and the default choice of Trash.

## Edit translations

For example, to correct Japanese text, edit the relevant `ja` file.

| Content | File |
| --- | --- |
| Scan view, filters and status | [src/locales/scan/ja.json](../src/locales/scan/ja.json) |
| Settings, shortcuts, dialogs and accessible names | [src/locales/details/ja.json](../src/locales/details/ja.json) |
| Native menus and errors | [src-tauri/locales/ja.json](../src-tauri/locales/ja.json) |
| macOS permission prompts | [src-tauri/macos/ja.lproj/InfoPlist.strings](../src-tauri/macos/ja.lproj/InfoPlist.strings) |
| Offline installation and README | [Japanese section of the guide](../src-tauri/dmg/install-guide.html) · [Japanese README](README.ja.md) |

- Use the English file in the same directory as a reference. Preserve keys, placeholders such as `{count}` and `{path}`, and the literal `node_modules`. Reorder placeholders to suit the language. Add new keys in every language.
- Switch languages in Settings and check long strings, shortcuts, accessible names and spoken status messages. For layout changes, check Arabic right-to-left layout and the reading order of paths.
- To add a language, register it in [src/languages.js](../src/languages.js) and the [Rust catalogs](../src-tauri/src/i18n.rs). Update language counts, the installation guide, README cross-links, the [translation form](../.github/ISSUE_TEMPLATE/03-translation.yml) and [tests](../tests/ui.test.mjs). The Simplified Chinese README lives at the repository root. macOS uses `zh-Hans` and `zh-Hant` for Chinese resources.

## Check your changes

Run `pnpm check:i18n` for translations alone. The [checker](../scripts/check-i18n.mjs) covers keys, placeholders, permission messages, README links and the installation guide. The frontend build includes this check. Install Chromium before your first browser test run and after Playwright updates.

```sh
pnpm build
pnpm exec playwright install chromium
pnpm test:ui
node --test tests/publish-continuous.test.mjs
cargo fmt --manifest-path src-tauri/Cargo.toml --all -- --check
cargo clippy --locked --manifest-path src-tauri/Cargo.toml --all-targets -- -D warnings
cargo test --locked --manifest-path src-tauri/Cargo.toml
```

Browser tests use a mock Tauri interface and sample paths. For interface changes, also try the affected task on a Mac using the keyboard and VoiceOver. Check that focus stays visible and returns when dialogs close. Try dark mode, Increase Contrast and Reduce Motion. Describe screenshots in text.

## Submit a pull request

Keep related changes together and target `main`. Describe the problem, the change and how you tested it. Link related issues and add redacted screenshots or steps when useful. Retain the [MIT license notice](../LICENSE).

[GitHub Actions](https://github.com/volunteer1024/NodeModulesCleaner/actions/workflows/ci.yml) runs frontend and Rust checks in parallel on pull requests targeting `main`. Pushes to `main`, `v*` tags and manual runs also produce an Apple silicon DMG after both checks pass. Download it from **Artifacts** on the run page within 14 days. After extracting the archive, run `shasum -a 256 -c *.dmg.sha256` in the directory containing the DMG and checksum.

## Download the latest development build

Pushes and manual runs on `main` can build in parallel. Updates to the [continuous pre-release](https://github.com/volunteer1024/NodeModulesCleaner/releases/tag/continuous) run one at a time. Only the latest commit on `main` can replace the downloads. The pre-release page links to the commit and workflow run.

Download the [DMG](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg) and [checksum](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg.sha256) into one directory and run `shasum -a 256 -c NodeModulesCleaner_aarch64.dmg.sha256`.

Development builds use an ad hoc signature and have not been notarized by Apple. Pull requests, version tags and manual builds on other branches cannot update this pre-release. The workflow leaves [stable releases](https://github.com/volunteer1024/NodeModulesCleaner/releases/latest) untouched. See the [README](README.en.md) for local packaging steps.
