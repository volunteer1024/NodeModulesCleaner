# 参与 NodeModulesCleaner

简体中文 · [English](docs/CONTRIBUTING.en.md) · [项目介绍](README.md)

## 反馈问题

在[反馈表单](https://github.com/volunteer1024/NodeModulesCleaner/issues/new/choose)中选择错误报告、功能建议、翻译纠错或无障碍问题。可以用你熟悉的语言填写。反馈翻译时，写出所在页面、原文和建议译法就很有帮助，无需搭建开发环境。

公开提交前请隐去真实路径、项目名和账号。涉及越权访问、意外删除或信息泄露时，请按[安全问题反馈指南](SECURITY.md)私下报告。

## 准备开发环境

在 Mac 上安装 Xcode Command Line Tools、稳定版 Rust（含 rustfmt 和 Clippy）、Node.js 24，以及 [package.json](package.json) 的 `packageManager` 指定的 pnpm。Fork 仓库，从最新的 `main` 创建分支。在仓库根目录运行以下命令。

```sh
pnpm install --frozen-lockfile
pnpm tauri dev
```

前端在 [src](src)，扫描、路径校验和清理逻辑在 [src-tauri/src](src-tauri/src)。测试文件操作时，请使用新建的临时目录和虚构的项目。涉及清理的改动应覆盖取消、路径变化和符号链接，保留确认步骤和默认移到废纸篓的行为。

## 修改翻译

以日语为例，修改对应位置的 `ja` 文件即可。

| 内容 | 文件 |
| --- | --- |
| 扫描页、筛选和状态 | [src/locales/scan/ja.json](src/locales/scan/ja.json) |
| 设置、快捷键、对话框和无障碍名称 | [src/locales/details/ja.json](src/locales/details/ja.json) |
| 原生菜单和错误 | [src-tauri/locales/ja.json](src-tauri/locales/ja.json) |
| macOS 权限提示 | [src-tauri/macos/ja.lproj/InfoPlist.strings](src-tauri/macos/ja.lproj/InfoPlist.strings) |
| 离线安装说明和 README | [安装指南中的日语段落](src-tauri/dmg/install-guide.html) · [日语 README](docs/README.ja.md) |

- 对照同目录的英文文案，保留键名、`{count}`、`{path}` 等占位符和 `node_modules`。可以根据语序移动占位符。新增文案时同步更新各语言的相同键。
- 在设置中切换语言，检查长文本、快捷键、屏幕阅读器读出的名称和状态。涉及布局时请检查阿拉伯语从右到左的排列，以及路径的显示顺序。
- 添加语言还需在 [src/languages.js](src/languages.js) 和 [Rust 语言目录](src-tauri/src/i18n.rs) 登记，更新语言数量、安装指南、README 互链、[翻译表单](.github/ISSUE_TEMPLATE/03-translation.yml)和[测试](tests/ui.test.mjs)。简体中文 README 位于仓库根目录，macOS 中文资源使用 `zh-Hans` 和 `zh-Hant`。

## 验证改动

单独检查翻译可用 `pnpm check:i18n`。[检查脚本](scripts/check-i18n.mjs)会核对键名、占位符、权限文案、README 互链和安装指南。前端构建已包含这一步。首次运行浏览器测试或更新 Playwright 后需安装 Chromium。

```sh
pnpm build
pnpm exec playwright install chromium
pnpm test:ui
node --test tests/publish-continuous.test.mjs
cargo fmt --manifest-path src-tauri/Cargo.toml --all -- --check
cargo clippy --locked --manifest-path src-tauri/Cargo.toml --all-targets -- -D warnings
cargo test --locked --manifest-path src-tauri/Cargo.toml
```

浏览器测试使用模拟的 Tauri 接口和示例路径。改动界面时，也请在 Mac 上用键盘和「旁白」走一遍相关操作，确认焦点可见、关闭对话框后焦点回到原处，并检查深色外观、提高对比度和减少动态效果。截图请配文字说明。

## 提交 Pull Request

向 `main` 提交一组相关改动，说明用户遇到的问题、你的改动和验证结果。可以附上相关 Issue、脱敏截图或操作步骤。请保留 [MIT 许可声明](LICENSE)。

[GitHub Actions](https://github.com/volunteer1024/NodeModulesCleaner/actions/workflows/ci.yml) 对发往 `main` 的 PR 并行运行前端和 Rust 检查。推送到 `main`、推送 `v*` 标签或手动运行时，检查通过后会额外生成 Apple 芯片版 DMG。可在当次运行的 **Artifacts** 下载构建产物，保留 14 天。解压后，在包含 DMG 和校验文件的目录中运行 `shasum -a 256 -c *.dmg.sha256`。

## 获取最新开发版

推送到 `main` 或在该分支手动运行工作流时，不同提交可以并行构建。更新 [continuous 预发布](https://github.com/volunteer1024/NodeModulesCleaner/releases/tag/continuous)时，任务依次执行，只有当前 `main` 的最新提交可以替换下载文件。预发布页列出了对应的提交和构建记录。

下载 [DMG](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg) 和 [SHA-256 校验文件](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg.sha256) 后，在同一目录运行 `shasum -a 256 -c NodeModulesCleaner_aarch64.dmg.sha256`。

开发版采用 ad hoc 签名，未经过 Apple 公证。PR、版本标签和其他分支的手动构建不会更新预发布。工作流保留已有的[正式版本](https://github.com/volunteer1024/NodeModulesCleaner/releases/latest)。手动打包命令见 [README](README.md)。
