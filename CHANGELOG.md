# 更新记录

简体中文 · [English](docs/CHANGELOG.en.md) · [下载正式版](https://github.com/volunteer1024/NodeModulesCleaner/releases/latest)

## [未发布](https://github.com/volunteer1024/NodeModulesCleaner/compare/v0.3.0...main)

- NodeClean 更名为 **NodeModulesCleaner**。应用、安装包和 GitHub 仓库使用新名称。保留原有应用标识和偏好设置，旧版安装包仍使用原名称。
- 界面、macOS 菜单、错误提示、权限说明和 README 支持 18 种语言。默认跟随系统，可在设置中切换，保留扫描结果和勾选状态。
- 补充屏幕阅读器使用的控件名称、状态提示和快捷键说明，支持阿拉伯语从右向左排版。
- DMG 由 Finder 显示图标名称，另附可离线阅读的多语言安装指南，包含键盘安装步骤。
- 新增示例截图、操作演示、[贡献指南](CONTRIBUTING.md)、四类反馈表单和[私密安全报告渠道](SECURITY.md)。项目采用 [MIT 许可证](LICENSE)，应用内附许可文件。
- GitHub Actions 自动检查翻译、键盘操作、浅色与深色模式下的无障碍表现，并运行 Rust 测试。`main` 最新提交通过检查并打包后，会更新[开发版预发布页](https://github.com/volunteer1024/NodeModulesCleaner/releases/tag/continuous)的 Apple 芯片版 DMG 和 SHA-256 校验文件。无需登录即可下载。

## [v0.3.0](https://github.com/volunteer1024/NodeModulesCleaner/releases/tag/v0.3.0) · 2026-12-12

首个公开版本，提供简体中文界面，支持搭载 Apple 芯片且运行 macOS 12.3 或更高版本的 Mac。

- 从 Finder 拖入项目文件夹，或扫描主目录，查看各项目的 `node_modules` 占用空间。
- 按项目名或路径搜索、排序，在 Finder 中定位目录，或选中至少 30 天未修改的目录。
- 清理前核对所选路径。默认移到废纸篓，也可明确选择永久删除并确认。
- 支持键盘快捷键、浅色与深色外观、提高对比度、减少动态效果和扫描排除项。
