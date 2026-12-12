# NodeModulesCleaner

[简体中文](../README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · **Deutsch** · [Italiano](README.it.md) · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md) · [Bahasa Indonesia](README.id.md) · [Tiếng Việt](README.vi.md)

NodeModulesCleaner sucht auf deinem Mac nach `node_modules` und zeigt den Speicherbedarf pro Projekt an. Du entscheidest, welche Ordner mit Abhängigkeiten du löschst.

**[Neueste Entwicklungsversion laden (Apple-Chip, DMG)](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg)** · [Stabile Version](https://github.com/volunteer1024/NodeModulesCleaner/releases/latest) · [Demo ansehen (GIF)](assets/demo.en.gif)

Installationsdatei und App der Version v0.3.0 heißen weiterhin **NodeClean**. Die Oberfläche ist auf vereinfachtem Chinesisch. Die Screenshots und die Demo zeigen Beispielprojekte in der Entwicklungsversion von **NodeModulesCleaner**, die 18 Sprachen unterstützt.

![Die Scanergebnisse zeigen Pfade und Größen der Abhängigkeitsordner von sechs Projekten. Zwei Ordner sind ausgewählt.](assets/scan.en.png)

In der Demo durchsuchen wir `~/Projects` und wählen zwei Ordner aus, die seit mindestens 30 Tagen unverändert sind. Im Bestätigungsdialog ist „In den Papierkorb legen“ voreingestellt. Ein Klick auf „Abbrechen“ lässt alle Dateien unverändert.

## Installation

Du brauchst einen Mac mit Apple-Chip und macOS 12.3 oder neuer.

Sobald Tests und Paketierung auf `main` erfolgreich abgeschlossen sind, wird die [DMG-Datei der Entwicklungsversion](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg) automatisch aktualisiert. Du kannst sie ohne Anmeldung bei GitHub herunterladen.

[Datei mit SHA-256-Prüfsumme](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg.sha256) · [Details zur Vorabversion](https://github.com/volunteer1024/NodeModulesCleaner/releases/tag/continuous)

1. Öffne die Datei mit der Endung `_aarch64.dmg`.
2. Ziehe **NodeModulesCleaner** von links auf **Applications** (Programme) rechts. Mit der Tastatur wählst du NodeModulesCleaner aus und kopierst die App mit `Command+C`. Öffne „Programme“ mit `Shift+Command+A` und füge die App mit `Command+V` ein.
3. Öffne NodeModulesCleaner nach dem Kopieren im Ordner „Programme“.

Die App hat eine Ad-hoc-Signatur und wurde von Apple nicht notarisiert. Gatekeeper zeigt beim ersten Öffnen möglicherweise eine Warnung an. [Apps sicher öffnen – Hinweise von Apple](https://support.apple.com/de-de/102445)

## Verwendung

1. Wähle Projektordner aus und starte den Scan oder ziehe einen oder mehrere Ordner aus dem Finder ins Fenster. Du kannst auch deinen Benutzerordner scannen.
2. Suche nach Projektname oder Pfad und sortiere nach Größe, Änderungsdatum oder Pfad. Jeden Ordner kannst du im Finder anzeigen.
3. Wähle die Ordner aus und prüfe die Pfade im Bestätigungsdialog. Standardmäßig landen die Ordner im Papierkorb. Bis du ihn leerst, um Speicherplatz freizugeben, kannst du sie wiederherstellen. **Endgültiges Löschen lässt sich nicht rückgängig machen.**

## Sprache und Bedienungshilfen

Die aus diesem Repository erstellte App unterstützt 18 Sprachen. Sie folgt den Systemeinstellungen und verwendet Englisch, falls keine Sprache passt. In den Einstellungen kannst du die Sprache wechseln, das helle oder dunkle Erscheinungsbild wählen, den Kontrast erhöhen, Bewegungen reduzieren und Ordner vom Scan ausschließen. Die Anleitung [Install Guide](../src-tauri/dmg/install-guide.html) auf dem DMG ist offline verfügbar.

<details>
<summary>Einstellungen im Dunkelmodus anzeigen</summary>

![Einstellungen im Dunkelmodus mit Optionen für Sprache, Erscheinungsbild, höheren Kontrast und weniger Bewegung.](assets/settings.en.png)

</details>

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

Installiere die Xcode Command Line Tools, die stabile Rust-Version, Node.js 24 (wie in der CI) und die in [`package.json`](../package.json) angegebene Version von [pnpm](https://pnpm.io/installation). Beachte die Voraussetzungen für [Tauri](https://v2.tauri.app/start/prerequisites/).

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

## Mitmachen

Über die [GitHub-Formulare](https://github.com/volunteer1024/NodeModulesCleaner/issues/new/choose) kannst du in deiner bevorzugten Sprache Fehler melden, Funktionen vorschlagen, Übersetzungen korrigieren oder auf Probleme mit der Barrierefreiheit hinweisen. Bitte [melde Sicherheitslücken vertraulich](https://github.com/volunteer1024/NodeModulesCleaner/security/advisories/new).

[Änderungsprotokoll](CHANGELOG.en.md) · [Code oder Übersetzungen beisteuern](CONTRIBUTING.en.md) · [Sicherheitsrichtlinie](SECURITY.en.md) · [Tests und Builds](https://github.com/volunteer1024/NodeModulesCleaner/actions) · [MIT-Lizenz](../LICENSE)
