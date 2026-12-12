# NodeModulesCleaner

**简体中文** · [繁體中文](docs/README.zh-TW.md) · [English](docs/README.en.md) · [日本語](docs/README.ja.md) · [한국어](docs/README.ko.md) · [Español](docs/README.es.md) · [Français](docs/README.fr.md) · [Deutsch](docs/README.de.md) · [Italiano](docs/README.it.md) · [Português (Brasil)](docs/README.pt-BR.md) · [Русский](docs/README.ru.md) · [Nederlands](docs/README.nl.md) · [Polski](docs/README.pl.md) · [Türkçe](docs/README.tr.md) · [العربية](docs/README.ar.md) · [हिन्दी](docs/README.hi.md) · [Bahasa Indonesia](docs/README.id.md) · [Tiếng Việt](docs/README.vi.md)

NodeModulesCleaner 在 Mac 上查找 `node_modules`，按项目显示占用空间，让你选择要清理的依赖目录。

**[下载最新开发版 DMG（Apple 芯片）](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg)** · [正式版](https://github.com/volunteer1024/NodeModulesCleaner/releases/latest) · [查看操作演示（GIF）](docs/assets/demo.zh-CN.gif)

v0.3.0 正式版的安装包和应用仍叫 **NodeClean**，界面为简体中文。截图和演示使用支持 18 种语言的 **NodeModulesCleaner** 开发版，展示的是示例项目。

![扫描结果按项目列出依赖目录的路径和大小，6 个项目中已勾选 2 个。](docs/assets/scan.zh-CN.png)

演示中先选择 `~/Projects` 并扫描，再用「选择 30 天未修改」勾选两个目录。查看默认选项「移到废纸篓」后，按「取消」保留所有文件。

## 安装

需要搭载 Apple 芯片、运行 macOS 12.3 或更新版本的 Mac。

`main` 分支每次通过测试并成功打包后，[开发版 DMG](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg) 都会自动更新。无需登录 GitHub 即可下载。

[SHA-256 校验文件](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg.sha256) · [预发布详情](https://github.com/volunteer1024/NodeModulesCleaner/releases/tag/continuous)

1. 打开文件名以 `_aarch64.dmg` 结尾的磁盘映像。
2. 将左侧的 **NodeModulesCleaner** 拖到右侧的 **Applications**（应用程序）。也可以用键盘安装。选中 NodeModulesCleaner，按 `Command+C` 复制，再按 `Shift+Command+A` 打开「应用程序」，然后按 `Command+V` 粘贴。
3. 复制完成后，从「应用程序」中打开 NodeModulesCleaner。

应用采用 ad hoc 签名，尚未经过 Apple 公证。首次打开时，Gatekeeper 可能会显示警告。[Apple 的应用安全说明](https://support.apple.com/zh-cn/102445)

## 使用

1. 选择项目文件夹并开始扫描，或直接从 Finder 拖入一个或多个文件夹。也可以扫描主目录。
2. 按项目名或路径搜索，按占用空间、修改时间或路径排序。可以在 Finder 中查看每个目录。
3. 勾选要删除的目录，在确认窗口核对路径。默认移到废纸篓，清空前可以恢复，清空后释放空间。**永久删除无法撤销。**

## 语言与无障碍

从本仓库构建的应用支持 18 种语言。默认跟随系统语言，没有匹配项时使用英语。按 `⌘ ,` 打开「设置」，可切换语言、选择浅色或深色外观、提高对比度、减少动态效果，还能设置扫描时要跳过的目录。安装包内的 [Install Guide](src-tauri/dmg/install-guide.html) 提供离线安装说明。

<details>
<summary>查看深色模式下的设置</summary>

![深色模式下的设置页。语言和外观均跟随系统，可开启「提高对比度」和「减少动态效果」。](docs/assets/settings.zh-CN.png)

</details>

按 Tab 将焦点移到结果列表。用上下方向键移动，按 Home 或 End 跳到首尾，按空格切换选中状态，按回车在 Finder 中显示目录。

`⌘` Command · `⇧` Shift · `⌫` Delete

| 快捷键 | 操作 |
| --- | --- |
| `⌘ ,` | 打开设置 |
| `⌘ 1` | 返回扫描页 |
| `⌘ O` | 选择文件夹 |
| `⌘ L` | 定位路径输入框 |
| `⌘ F` | 搜索结果 |
| `⌘ R` | 扫描当前目标 |
| `⇧ ⌘ R` | 扫描主目录 |
| `⌘ A` | 选择所有筛选结果 |
| `⌘ ⌫` | 打开删除确认窗口 |
| `Esc` | 停止扫描或关闭对话框 |

## 本地开发

安装 Xcode Command Line Tools、Rust 稳定版、Node.js 24（与 CI 一致），以及 [`package.json`](package.json) 指定版本的 [pnpm](https://pnpm.io/installation)。参阅 [Tauri](https://v2.tauri.app/start/prerequisites/)。

```sh
pnpm install --frozen-lockfile
pnpm tauri dev
```

检查翻译、编译前端并运行 Rust 测试。

```sh
pnpm check:i18n
pnpm build
cargo test --locked --manifest-path src-tauri/Cargo.toml
```

在 Apple 芯片 Mac 上构建应用并打包 DMG。输出目录分别为 `src-tauri/target/release/bundle/macos/` 和 `src-tauri/target/release/bundle/dmg/`。

```sh
pnpm tauri build --bundles app
python3 -m venv .venv-dmg
.venv-dmg/bin/pip install -r src-tauri/dmg/requirements.txt
.venv-dmg/bin/python src-tauri/dmg/build.py
```

## 参与项目

你可以用自己习惯的语言填写[反馈表单](https://github.com/volunteer1024/NodeModulesCleaner/issues/new/choose)，报告错误、建议新功能、纠正翻译或反馈无障碍问题。请[私下报告安全漏洞](https://github.com/volunteer1024/NodeModulesCleaner/security/advisories/new)。

[更新记录](CHANGELOG.md) · [贡献代码和翻译](CONTRIBUTING.md) · [安全政策](SECURITY.md) · [测试与打包](https://github.com/volunteer1024/NodeModulesCleaner/actions) · [MIT 许可证](LICENSE)
