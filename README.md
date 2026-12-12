# NodeClean

NodeClean 是一款 macOS 工具，用来查找占用磁盘空间的 `node_modules` 目录。按项目查看目录和体积，选中要清理的依赖，再统一处理。

## 安装

需要搭载 Apple 芯片的 Mac，系统为 macOS 12.3 或更新版本。

1. 在 [GitHub Releases](../../releases/latest) 下载文件名以 `_aarch64.dmg` 结尾的安装包。
2. 打开 DMG，把左侧的 **NodeClean** 拖到右侧的 **Applications（应用程序）**。
3. 在「应用程序」中打开 NodeClean。

当前安装包采用 ad hoc 签名，尚未经过 Apple 公证。首次打开时可能出现 Gatekeeper 提示。 [Apple 的安全打开应用说明](https://support.apple.com/zh-cn/102445)

## 使用

1. 选择项目文件夹后点击「开始扫描」，也可以直接将一个或多个文件夹从 Finder 拖入窗口。要从用户主目录查找项目，点击「扫描主目录」。
2. 结果可按项目名或路径搜索，或按占用空间、修改时间排序。每条结果可在 Finder 中定位。
3. 勾选目录并点击「删除所选」。默认移到废纸篓，可以恢复，清空废纸篓后释放空间。选择「直接永久删除」并确认后，所选目录将无法恢复。

在「设置」中可以选择浅色、深色或跟随系统，调整对比度和动态效果，也可以设置扫描时跳过的目录。

| 快捷键 | 操作 |
| --- | --- |
| `⌘ ,` | 打开设置 |
| `⌘ O` | 选择文件夹 |
| `⌘ L` | 定位路径输入框 |
| `⌘ F` | 搜索结果 |
| `⌘ R` | 扫描当前目标 |
| `⇧ ⌘ R` | 扫描主目录 |
| `⌘ ⌫` | 打开删除确认 |
| `Esc` | 停止扫描或关闭对话框 |

## 本地开发

安装 Xcode Command Line Tools、Rust stable、Node.js 22 或更新版本，以及项目在 `package.json` 中指定的 pnpm 版本。 [Tauri 开发环境](https://v2.tauri.app/start/prerequisites/) · [pnpm 安装](https://pnpm.io/installation)

```sh
pnpm install --frozen-lockfile
pnpm tauri dev
```

运行前端编译和 Rust 测试。

```sh
pnpm build
cargo test --locked --manifest-path src-tauri/Cargo.toml
```

在 Apple Silicon Mac 上构建发布版。

```sh
pnpm tauri build --bundles app,dmg
```

应用与安装包分别输出到 `src-tauri/target/release/bundle/macos/` 和 `src-tauri/target/release/bundle/dmg/`。
