# NodeModulesCleaner

[简体中文](../README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · **日本語** · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md) · [Bahasa Indonesia](README.id.md) · [Tiếng Việt](README.vi.md)

NodeModulesCleaner は Mac 上の `node_modules` を検索し、使用容量をプロジェクトごとに表示します。不要な依存パッケージのフォルダを選んで削除できます。

**[最新の開発版 DMG をダウンロード（Apple シリコン）](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg)** · [正式版](https://github.com/volunteer1024/NodeModulesCleaner/releases/latest) · [操作デモを見る（GIF）](assets/demo.en.gif)

正式版 v0.3.0 のインストーラとアプリの名前は引き続き **NodeClean** で、表示言語は簡体字中国語です。スクリーンショットとデモでは、18 言語に対応した **NodeModulesCleaner** の開発版でサンプルプロジェクトを使用しています。

![6 件のプロジェクトの依存関係フォルダのパスとサイズが並ぶスキャン結果。2 件が選択されています。](assets/scan.en.png)

デモでは `~/Projects` をスキャンし、30 日以上変更のないフォルダを 2 件選択します。確認画面で既定の「ゴミ箱に入れる」を確認した後、「キャンセル」を選んですべてのファイルを残します。

## インストール

Apple シリコン搭載の Mac と macOS 12.3 以降が必要です。

`main` ブランチでテストとパッケージ作成が成功するたびに、[開発版の DMG](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg) が自動更新されます。GitHub にサインインせずにダウンロードできます。

[SHA-256 チェックサムファイル](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg.sha256) · [プレリリースの詳細](https://github.com/volunteer1024/NodeModulesCleaner/releases/tag/continuous)

1. ファイル名が `_aarch64.dmg` で終わるディスクイメージを開きます。
2. 左側の **NodeModulesCleaner** を右側の **Applications**（アプリケーション）にドラッグします。キーボードを使う場合は、NodeModulesCleaner を選択して `Command+C` でコピーし、`Shift+Command+A` で「アプリケーション」を開いて `Command+V` でペーストします。
3. コピーが完了したら、「アプリケーション」から NodeModulesCleaner を開きます。

このアプリはアドホック署名を使用しており、Apple の公証を受けていません。初回起動時に Gatekeeper が警告を表示することがあります。[アプリを安全に開くための Apple のガイド](https://support.apple.com/ja-jp/102445)

## 使い方

1. プロジェクトフォルダを選択してスキャンを開始するか、Finder から 1 つ以上のフォルダをドラッグします。ホームフォルダもスキャンできます。
2. プロジェクト名またはパスで検索し、サイズ、変更日、パスで並べ替えられます。各フォルダは Finder で表示できます。
3. 削除するフォルダを選び、確認ダイアログでパスを確認します。標準ではゴミ箱に移動します。ゴミ箱を空にすると容量が解放され、それまでは元に戻せます。**完全に削除すると元に戻せません。**

## 言語とアクセシビリティ

このリポジトリからビルドしたアプリは 18 言語に対応します。システムの優先言語に従い、一致しない場合は英語で表示します。「設定」では言語やライト／ダークの外観を変更し、コントラストを上げたり、動きを減らしたり、スキャンの除外項目を設定したりできます。DMG 内の [Install Guide](../src-tauri/dmg/install-guide.html) はオフラインで読めます。

<details>
<summary>ダークモードの設定画面を表示</summary>

![言語、外観、コントラストを上げる設定、視差効果を減らす設定が並ぶダークモードの画面。](assets/settings.en.png)

</details>

Tab で結果リストに移動します。上下の矢印キーで行を移動し、Home と End で先頭と末尾にジャンプします。スペースで選択を切り替え、Return で Finder に表示します。

`⌘` Command · `⇧` Shift · `⌫` Delete

| ショートカット | 操作 |
| --- | --- |
| `⌘ ,` | 設定を開く |
| `⌘ 1` | スキャン画面に戻る |
| `⌘ O` | フォルダを選択 |
| `⌘ L` | パス入力欄に移動 |
| `⌘ F` | 結果を検索 |
| `⌘ R` | 現在の対象をスキャン |
| `⇧ ⌘ R` | ホームフォルダをスキャン |
| `⌘ A` | 絞り込んだ結果をすべて選択 |
| `⌘ ⌫` | 削除の確認ダイアログを開く |
| `Esc` | スキャンを停止、またはダイアログを閉じる |

## ローカルでの開発

Xcode Command Line Tools、Rust の安定版、Node.js 24（CI と同じバージョン）、[`package.json`](../package.json) で指定されたバージョンの [pnpm](https://pnpm.io/installation) をインストールします。[Tauri](https://v2.tauri.app/start/prerequisites/) の前提条件を参照してください。

```sh
pnpm install --frozen-lockfile
pnpm tauri dev
```

翻訳をチェックし、フロントエンドをビルドして Rust のテストを実行します。

```sh
pnpm check:i18n
pnpm build
cargo test --locked --manifest-path src-tauri/Cargo.toml
```

Apple シリコン搭載の Mac でアプリをビルドし、DMG を作成します。出力先はそれぞれ `src-tauri/target/release/bundle/macos/` と `src-tauri/target/release/bundle/dmg/` です。

```sh
pnpm tauri build --bundles app
python3 -m venv .venv-dmg
.venv-dmg/bin/pip install -r src-tauri/dmg/requirements.txt
.venv-dmg/bin/python src-tauri/dmg/build.py
```

## コミュニティ

不具合の報告、機能の提案、翻訳の修正、アクセシビリティに関するご意見は、使い慣れた言語で[フィードバックフォーム](https://github.com/volunteer1024/NodeModulesCleaner/issues/new/choose)にご記入ください。脆弱性の報告には[非公開フォーム](https://github.com/volunteer1024/NodeModulesCleaner/security/advisories/new)をご利用ください。

[変更履歴](CHANGELOG.en.md) · [コードや翻訳で貢献する](CONTRIBUTING.en.md) · [セキュリティポリシー](SECURITY.en.md) · [テストとビルド](https://github.com/volunteer1024/NodeModulesCleaner/actions) · [MIT ライセンス](../LICENSE)
