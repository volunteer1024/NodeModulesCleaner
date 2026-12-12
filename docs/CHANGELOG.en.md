# Changelog

[简体中文](../CHANGELOG.md) · English · [Download the latest release](https://github.com/volunteer1024/NodeModulesCleaner/releases/latest)

## [Unreleased](https://github.com/volunteer1024/NodeModulesCleaner/compare/v0.3.0...main)

- Renamed NodeClean to **NodeModulesCleaner** across the app, DMG and GitHub repository. The bundle identifier and preferences are unchanged. Earlier downloads retain their original name.
- The interface, macOS menus, error messages, permission prompts and README now support 18 languages. The app follows the system language by default. Switching languages in Settings preserves scan results and selections.
- Added localized control names, status messages and shortcut descriptions for screen readers, plus right-to-left layout for Arabic.
- Finder displays the icon labels in the DMG. An offline multilingual installation guide includes keyboard instructions.
- Added screenshots, a demo, a [contribution guide](CONTRIBUTING.en.md), four issue forms and a [private security reporting channel](SECURITY.en.md). The project uses the [MIT License](../LICENSE), also included in the app bundle.
- GitHub Actions checks translations, keyboard behavior and accessibility in light and dark modes and runs Rust tests. When the latest commit on `main` passes these checks and packaging, the [development pre-release](https://github.com/volunteer1024/NodeModulesCleaner/releases/tag/continuous) gets an updated Apple silicon DMG and SHA-256 checksum. No sign-in is required.

## [v0.3.0](https://github.com/volunteer1024/NodeModulesCleaner/releases/tag/v0.3.0) · 2026-12-12

First public release, with a Simplified Chinese interface for Apple silicon Macs running macOS 12.3 or later.

- Drag in project folders from Finder or scan your home folder to see how much space each project’s `node_modules` uses.
- Search by project or path, sort results, reveal a folder in Finder and select folders unchanged for at least 30 days.
- Review selected paths before cleanup. Move folders to the Trash by default or explicitly choose and confirm permanent deletion.
- Use keyboard shortcuts, light and dark appearances, increased contrast, reduced motion and scan exclusions.
