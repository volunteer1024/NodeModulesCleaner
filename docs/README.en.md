# NodeModulesCleaner

[简体中文](../README.md) · [繁體中文](README.zh-TW.md) · **English** · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md) · [Bahasa Indonesia](README.id.md) · [Tiếng Việt](README.vi.md)

NodeModulesCleaner finds `node_modules` on your Mac and shows how much space each project uses. You choose which dependency folders to remove.

**[Download the latest development DMG (Apple silicon)](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg)** · [Stable release](https://github.com/volunteer1024/NodeModulesCleaner/releases/latest) · [Watch the demo (GIF)](assets/demo.en.gif)

The v0.3.0 installer and app still use the name **NodeClean**. The app’s interface is in Simplified Chinese. The screenshots and demo show sample projects in the **NodeModulesCleaner** development build, which supports 18 languages.

![Scan results show dependency folder paths and sizes for six projects. Two are selected.](assets/scan.en.png)

In the demo, we scan `~/Projects` and choose **Select unchanged for 30+ days**. Two folders match. The confirmation dialog defaults to **Move to Trash**. We choose **Cancel** to keep all files in place.

## Installation

Requires a Mac with Apple silicon running macOS 12.3 or later.

The [development DMG](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg) updates automatically after each successful test and packaging run on `main`. You can download it without signing in to GitHub.

[SHA-256 checksum file](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg.sha256) · [Pre-release details](https://github.com/volunteer1024/NodeModulesCleaner/releases/tag/continuous)

1. Open the file ending in `_aarch64.dmg`.
2. Drag **NodeModulesCleaner** on the left to **Applications** on the right. To use the keyboard, select NodeModulesCleaner, press `Command+C` to copy it, press `Shift+Command+A` to open Applications, then press `Command+V` to paste.
3. Once copying finishes, open NodeModulesCleaner from Applications.

The app has an ad hoc signature and has not been notarized by Apple. Gatekeeper may display a warning on first launch. [Apple’s guide to opening apps safely](https://support.apple.com/en-us/102445)

## Using NodeModulesCleaner

1. Choose project folders and start a scan, or drag one or more folders from Finder. You can also scan your home folder.
2. Search by project name or path. Sort by size, modification date, or path. You can reveal any result in Finder.
3. Select folders to delete and check their paths in the confirmation dialog. By default, they go to the Trash. You can restore them until you empty the Trash to free space. **Permanent deletion cannot be undone.**

## Language and accessibility

Builds from this repository support 18 languages. The app follows your system preferences and falls back to English. In Settings you can switch languages, choose light or dark mode, increase contrast, reduce motion, and adjust scan exclusions. The DMG includes an offline [Install Guide](../src-tauri/dmg/install-guide.html).

<details>
<summary>View Settings in dark mode</summary>

![Settings in dark mode, with language, appearance, increased contrast and reduced motion options.](assets/settings.en.png)

</details>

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

Install Xcode Command Line Tools, stable Rust, Node.js 24 (as used in CI), and the version of [pnpm](https://pnpm.io/installation) specified in [`package.json`](../package.json). See the [Tauri](https://v2.tauri.app/start/prerequisites/) prerequisites.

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

## Community

Use the [issue forms](https://github.com/volunteer1024/NodeModulesCleaner/issues/new/choose) in your preferred language to report a bug, suggest a feature, correct a translation, or flag an accessibility issue. Please [report security vulnerabilities privately](https://github.com/volunteer1024/NodeModulesCleaner/security/advisories/new).

[Changelog](CHANGELOG.en.md) · [Contribute code or translations](CONTRIBUTING.en.md) · [Security policy](SECURITY.en.md) · [Tests and builds](https://github.com/volunteer1024/NodeModulesCleaner/actions) · [MIT License](../LICENSE)
