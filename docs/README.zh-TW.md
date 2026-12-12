# NodeModulesCleaner

[简体中文](../README.md) · **繁體中文** · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md) · [Bahasa Indonesia](README.id.md) · [Tiếng Việt](README.vi.md)

NodeModulesCleaner 會在 Mac 上尋找 `node_modules`，依專案顯示使用的儲存空間，讓你選擇要清理的相依套件檔案夾。

**[下載最新開發版 DMG（Apple 晶片）](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg)** · [正式版](https://github.com/volunteer1024/NodeModulesCleaner/releases/latest) · [觀看操作示範（GIF）](assets/demo.zh-CN.gif)

v0.3.0 正式版的安裝檔和 App 仍名為 **NodeClean**，介面為簡體中文。截圖與示範使用支援 18 種語言的 **NodeModulesCleaner** 開發版，展示的是範例專案。

![掃描結果依專案列出相依套件檔案夾的路徑和大小，6 個專案中已勾選 2 個。](assets/scan.zh-CN.png)

示範中先選取 `~/Projects` 並掃描，再用「選取 30 天未修改的項目」勾選兩個檔案夾。查看預設選項「丟到垃圾桶」後，按一下「取消」保留所有檔案。

## 安裝

需要搭載 Apple 晶片且執行 macOS 12.3 或更新版本的 Mac。

`main` 分支每次通過測試並成功封裝後，[開發版 DMG](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg) 都會自動更新。無需登入 GitHub 即可下載。

[SHA-256 校驗檔](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg.sha256) · [預覽版本詳細資訊](https://github.com/volunteer1024/NodeModulesCleaner/releases/tag/continuous)

1. 開啟檔名以 `_aarch64.dmg` 結尾的磁碟映像檔。
2. 將左側的 **NodeModulesCleaner** 拖移到右側的 **Applications**（應用程式）。也可以使用鍵盤。選取 NodeModulesCleaner，按 `Command+C` 拷貝，再按 `Shift+Command+A` 開啟「應用程式」，然後按 `Command+V` 貼上。
3. 拷貝完成後，從「應用程式」開啟 NodeModulesCleaner。

此 App 使用 ad hoc 簽署，尚未經過 Apple 公證。首次開啟時，Gatekeeper 可能會顯示警告。[Apple 的安全開啟 App 說明](https://support.apple.com/zh-tw/102445)

## 使用方式

1. 選取專案檔案夾後開始掃描，或直接從 Finder 拖入一或多個檔案夾。也可以掃描個人專屬檔案夾。
2. 依專案名稱或路徑搜尋，依大小、修改時間或路徑排序。可在 Finder 中顯示每個檔案夾。
3. 勾選要刪除的檔案夾，在確認視窗中核對路徑。預設會移至垃圾桶，清空前可以復原，清空後才會釋出空間。**永久刪除無法復原。**

## 語言與輔助使用

從此儲存庫建置的 App 支援 18 種語言，預設使用系統語言，無法配對時使用英文。在設定中可以切換語言、選擇淺色或深色外觀、增加對比、減少動態效果，以及設定掃描時要略過的項目。磁碟映像檔內的 [Install Guide](../src-tauri/dmg/install-guide.html) 提供離線安裝說明。

<details>
<summary>查看深色模式下的設定</summary>

![深色設定畫面提供語言、外觀、增加對比和減少動態效果等選項。](assets/settings.zh-CN.png)

</details>

按 Tab 將焦點移到結果列表。使用上下方向鍵移動，按 Home 或 End 跳到首尾，按空白鍵切換選取狀態，按 Return 在 Finder 中顯示檔案夾。

`⌘` Command · `⇧` Shift · `⌫` Delete

| 快速鍵 | 操作 |
| --- | --- |
| `⌘ ,` | 開啟設定 |
| `⌘ 1` | 回到掃描畫面 |
| `⌘ O` | 選擇檔案夾 |
| `⌘ L` | 將焦點移到路徑欄位 |
| `⌘ F` | 搜尋結果 |
| `⌘ R` | 掃描目前的目標 |
| `⇧ ⌘ R` | 掃描個人專屬檔案夾 |
| `⌘ A` | 選取所有篩選結果 |
| `⌘ ⌫` | 開啟刪除確認視窗 |
| `Esc` | 停止掃描或關閉對話框 |

## 本機開發

安裝 Xcode Command Line Tools、Rust 穩定版、Node.js 24（與 CI 一致），以及 [`package.json`](../package.json) 指定版本的 [pnpm](https://pnpm.io/installation)。請參閱 [Tauri](https://v2.tauri.app/start/prerequisites/)。

```sh
pnpm install --frozen-lockfile
pnpm tauri dev
```

檢查翻譯、編譯前端並執行 Rust 測試。

```sh
pnpm check:i18n
pnpm build
cargo test --locked --manifest-path src-tauri/Cargo.toml
```

在搭載 Apple 晶片的 Mac 上建置 App 並製作 DMG。輸出目錄分別是 `src-tauri/target/release/bundle/macos/` 和 `src-tauri/target/release/bundle/dmg/`。

```sh
pnpm tauri build --bundles app
python3 -m venv .venv-dmg
.venv-dmg/bin/pip install -r src-tauri/dmg/requirements.txt
.venv-dmg/bin/python src-tauri/dmg/build.py
```

## 參與專案

你可以用自己習慣的語言填寫[意見回饋表單](https://github.com/volunteer1024/NodeModulesCleaner/issues/new/choose)，回報錯誤、建議新功能、修正翻譯或反映輔助使用問題。請[私下通報安全漏洞](https://github.com/volunteer1024/NodeModulesCleaner/security/advisories/new)。

[更新記錄](../CHANGELOG.md) · [貢獻程式碼和翻譯](../CONTRIBUTING.md) · [安全性政策](../SECURITY.md) · [測試與打包](https://github.com/volunteer1024/NodeModulesCleaner/actions) · [MIT 授權條款](../LICENSE)
