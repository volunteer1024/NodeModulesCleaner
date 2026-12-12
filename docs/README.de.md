# NodeClean

[简体中文](../README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · **Deutsch** · [Italiano](README.it.md) · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md) · [Bahasa Indonesia](README.id.md) · [Tiếng Việt](README.vi.md)

NodeClean sucht auf deinem Mac nach `node_modules` und zeigt den Speicherbedarf pro Projekt an. Du entscheidest, welche Ordner mit Abhängigkeiten du löschst.

## Installation

Du brauchst einen Mac mit Apple-Chip und macOS 12.3 oder neuer.

1. Lade unter [GitHub Releases](https://github.com/volunteer1024/NodeClean/releases/latest) die Datei mit der Endung `_aarch64.dmg` herunter und öffne sie.
2. Ziehe **NodeClean** von links auf **Applications** (Programme) rechts. Mit der Tastatur wählst du NodeClean aus und kopierst die App mit `Command+C`. Öffne „Programme“ mit `Shift+Command+A` und füge die App mit `Command+V` ein.
3. Öffne NodeClean nach dem Kopieren im Ordner „Programme“.

Die App hat eine Ad-hoc-Signatur und wurde von Apple nicht notarisiert. Gatekeeper zeigt beim ersten Öffnen möglicherweise eine Warnung an. [Apps sicher öffnen – Hinweise von Apple](https://support.apple.com/de-de/102445)

## Verwendung

1. Wähle Projektordner aus und starte den Scan oder ziehe einen oder mehrere Ordner aus dem Finder ins Fenster. Du kannst auch deinen Benutzerordner scannen.
2. Suche nach Projektname oder Pfad und sortiere nach Größe, Änderungsdatum oder Pfad. Jeden Ordner kannst du im Finder anzeigen.
3. Wähle die Ordner aus und prüfe die Pfade im Bestätigungsdialog. Standardmäßig landen die Ordner im Papierkorb. Bis du ihn leerst, um Speicherplatz freizugeben, kannst du sie wiederherstellen. **Endgültiges Löschen lässt sich nicht rückgängig machen.**

## Sprache und Bedienungshilfen

Die aus diesem Repository erstellte App unterstützt 18 Sprachen. Sie folgt den Systemeinstellungen und verwendet Englisch, falls keine Sprache passt. In den Einstellungen kannst du die Sprache wechseln, das helle oder dunkle Erscheinungsbild wählen, den Kontrast erhöhen, Bewegungen reduzieren und Ordner vom Scan ausschließen. Die Anleitung [Install Guide](../src-tauri/dmg/install-guide.html) auf dem DMG ist offline verfügbar.

Mit Tab gelangst du zur Ergebnisliste. Die Pfeiltasten nach oben und unten wechseln die Zeile, Pos1 und Ende springen zur ersten und letzten Zeile. Mit der Leertaste änderst du die Auswahl und mit der Eingabetaste zeigst du den Ordner im Finder an.

`⌘` Command · `⇧` Shift · `⌫` Delete

| Tastenkürzel | Aktion |
| --- | --- |
| `⌘ ,` | Einstellungen öffnen |
| `⌘ 1` | Zur Scanansicht zurückkehren |
| `⌘ O` | Ordner auswählen |
| `⌘ L` | Zum Pfadfeld wechseln |
| `⌘ F` | Ergebnisse durchsuchen |
| `⌘ R` | Aktuelle Ziele scannen |
| `⇧ ⌘ R` | Benutzerordner scannen |
| `⌘ A` | Alle gefilterten Ergebnisse auswählen |
| `⌘ ⌫` | Löschbestätigung öffnen |
| `Esc` | Scan stoppen oder Dialog schließen |

## Lokale Entwicklung

Installiere die Xcode Command Line Tools, die stabile Rust-Version, Node.js 22 oder neuer und die in [`package.json`](../package.json) angegebene Version von [pnpm](https://pnpm.io/installation). Beachte die Voraussetzungen für [Tauri](https://v2.tauri.app/start/prerequisites/).

```sh
pnpm install --frozen-lockfile
pnpm tauri dev
```

Prüfe die Übersetzungen, erstelle das Frontend und führe die Rust-Tests aus.

```sh
pnpm check:i18n
pnpm build
cargo test --locked --manifest-path src-tauri/Cargo.toml
```

Erstelle die App und das DMG auf einem Mac mit Apple-Chip. Die App liegt anschließend in `src-tauri/target/release/bundle/macos/`, das DMG in `src-tauri/target/release/bundle/dmg/`.

```sh
pnpm tauri build --bundles app
python3 -m venv .venv-dmg
.venv-dmg/bin/pip install -r src-tauri/dmg/requirements.txt
.venv-dmg/bin/python src-tauri/dmg/build.py
```
