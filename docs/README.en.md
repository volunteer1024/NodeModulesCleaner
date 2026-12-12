# NodeClean

[简体中文](../README.md) · [繁體中文](README.zh-TW.md) · **English** · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md) · [Bahasa Indonesia](README.id.md) · [Tiếng Việt](README.vi.md)

NodeClean finds `node_modules` on your Mac and shows how much space each project uses. You choose which dependency folders to remove.

## Installation

Requires a Mac with Apple silicon running macOS 12.3 or later.

1. Download the file ending in `_aarch64.dmg` from [GitHub Releases](https://github.com/volunteer1024/NodeClean/releases/latest) and open it.
2. Drag **NodeClean** on the left to **Applications** on the right. To use the keyboard, select NodeClean, press `Command+C` to copy it, press `Shift+Command+A` to open Applications, then press `Command+V` to paste.
3. Once copying finishes, open NodeClean from Applications.

The app has an ad hoc signature and has not been notarized by Apple. Gatekeeper may display a warning on first launch. [Apple’s guide to opening apps safely](https://support.apple.com/en-us/102445)

## Using NodeClean

1. Choose project folders and start a scan, or drag one or more folders from Finder. You can also scan your home folder.
2. Search by project name or path. Sort by size, modification date, or path. You can reveal any result in Finder.
3. Select folders to delete and check their paths in the confirmation dialog. By default, they go to the Trash. You can restore them until you empty the Trash to free space. **Permanent deletion cannot be undone.**

## Language and accessibility

Builds from this repository support 18 languages. The app follows your system preferences and falls back to English. In Settings you can switch languages, choose light or dark mode, increase contrast, reduce motion, and adjust scan exclusions. The DMG includes an offline [Install Guide](../src-tauri/dmg/install-guide.html).

Press Tab to focus the results. Use the up and down arrows to move, Home or End to jump to the first or last row, Space to toggle selection, and Return to reveal a folder in Finder.

`⌘` Command · `⇧` Shift · `⌫` Delete

| Shortcut | Action |
| --- | --- |
| `⌘ ,` | Open Settings |
| `⌘ 1` | Return to the scan view |
| `⌘ O` | Choose folders |
| `⌘ L` | Focus the path field |
| `⌘ F` | Search results |
| `⌘ R` | Scan current targets |
| `⇧ ⌘ R` | Scan the home folder |
| `⌘ A` | Select all filtered results |
| `⌘ ⌫` | Open the deletion confirmation dialog |
| `Esc` | Stop scanning or close a dialog |

## Local development

Install Xcode Command Line Tools, stable Rust, Node.js 22 or later, and the version of [pnpm](https://pnpm.io/installation) specified in [`package.json`](../package.json). See the [Tauri](https://v2.tauri.app/start/prerequisites/) prerequisites.

```sh
pnpm install --frozen-lockfile
pnpm tauri dev
```

Check translations, build the frontend, and run Rust tests.

```sh
pnpm check:i18n
pnpm build
cargo test --locked --manifest-path src-tauri/Cargo.toml
```

Build the app and package the DMG on an Apple silicon Mac. The output directories are `src-tauri/target/release/bundle/macos/` and `src-tauri/target/release/bundle/dmg/`, respectively.

```sh
pnpm tauri build --bundles app
python3 -m venv .venv-dmg
.venv-dmg/bin/pip install -r src-tauri/dmg/requirements.txt
.venv-dmg/bin/python src-tauri/dmg/build.py
```
