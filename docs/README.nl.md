# NodeModulesCleaner

[简体中文](../README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru.md) · **Nederlands** · [Polski](README.pl.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md) · [Bahasa Indonesia](README.id.md) · [Tiếng Việt](README.vi.md)

NodeModulesCleaner zoekt op je Mac naar `node_modules` en laat per project zien hoeveel ruimte de mappen innemen. Je kiest zelf welke mappen met afhankelijkheden je verwijdert.

**[Nieuwste ontwikkelversie downloaden (Apple silicon, DMG)](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg)** · [Stabiele versie](https://github.com/volunteer1024/NodeModulesCleaner/releases/latest) · [Bekijk de demo (GIF)](assets/demo.en.gif)

Het installatiebestand en de app heten in versie v0.3.0 nog **NodeClean**. De interface is in vereenvoudigd Chinees. De schermafbeeldingen en de demo tonen voorbeeldprojecten in de ontwikkelversie van **NodeModulesCleaner**, die 18 talen ondersteunt.

![De scan toont paden en groottes van de mappen met afhankelijkheden van zes projecten. Twee mappen zijn geselecteerd.](assets/scan.en.png)

In de demo scannen we `~/Projects` en selecteren we twee mappen die al minstens 30 dagen ongewijzigd zijn. De standaardoptie in het bevestigingsvenster is ‘Verplaats naar prullenmand’. We klikken op ‘Annuleer’ zodat alle bestanden blijven staan.

## Installatie

Je hebt een Mac met Apple silicon en macOS 12.3 of nieuwer nodig.

De [DMG van de ontwikkelversie](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg) wordt automatisch bijgewerkt zodra de tests en het maken van het pakket op `main` zijn geslaagd. Je kunt de DMG downloaden zonder je aan te melden bij GitHub.

[Bestand met SHA-256-controlesom](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg.sha256) · [Details van de voorlopige versie](https://github.com/volunteer1024/NodeModulesCleaner/releases/tag/continuous)

1. Open het bestand waarvan de naam eindigt op `_aarch64.dmg`.
2. Sleep **NodeModulesCleaner** aan de linkerkant naar **Applications** (Apps) aan de rechterkant. Met het toetsenbord selecteer je NodeModulesCleaner en druk je op `Command+C` om de app te kopiëren, op `Shift+Command+A` om Apps te openen en op `Command+V` om de app te plakken.
3. Open NodeModulesCleaner na het kopiëren vanuit de map Apps.

De app heeft een ad-hocondertekening en is niet door Apple genotariseerd. Bij het eerste gebruik kan Gatekeeper een waarschuwing tonen. [Apple over het veilig openen van apps](https://support.apple.com/nl-nl/102445)

## Gebruik

1. Kies projectmappen en start de scan of sleep een of meer mappen vanuit de Finder. Je kunt ook je thuismap scannen.
2. Zoek op projectnaam of pad en sorteer op grootte, wijzigingsdatum of pad. Je kunt elke map in de Finder tonen.
3. Selecteer de mappen en controleer de paden in het bevestigingsvenster. Standaard gaan de mappen naar de prullenmand. Je kunt ze terugzetten totdat je de prullenmand leegt om ruimte vrij te maken. **Definitief verwijderen kan niet ongedaan worden gemaakt.**

## Taal en toegankelijkheid

De app die je uit deze repository bouwt, ondersteunt 18 talen. De app volgt je taalvoorkeuren en gebruikt Engels als er geen overeenkomst is. In Instellingen kun je de taal aanpassen, een licht of donker uiterlijk kiezen, het contrast verhogen, beweging verminderen en mappen uitsluiten van scans. In het DMG-bestand vind je de offline handleiding [Install Guide](../src-tauri/dmg/install-guide.html).

<details>
<summary>Bekijk de instellingen in de donkere modus</summary>

![Instellingen in de donkere modus met opties voor taal, weergave, meer contrast en minder beweging.](assets/settings.en.png)

</details>

Ga met Tab naar de resultaten. Gebruik de pijlen omhoog en omlaag om te navigeren, Home en End voor de eerste en laatste rij, de spatiebalk om de selectie te wijzigen en Return om een map in de Finder te tonen.

`⌘` Command · `⇧` Shift · `⌫` Delete

| Toetscombinatie | Actie |
| --- | --- |
| `⌘ ,` | Instellingen openen |
| `⌘ 1` | Terug naar de scanweergave |
| `⌘ O` | Mappen kiezen |
| `⌘ L` | Naar het padveld gaan |
| `⌘ F` | In resultaten zoeken |
| `⌘ R` | Huidige doelen scannen |
| `⇧ ⌘ R` | Thuismap scannen |
| `⌘ A` | Alle gefilterde resultaten selecteren |
| `⌘ ⌫` | Bevestigingsvenster voor verwijderen openen |
| `Esc` | Scan stoppen of dialoogvenster sluiten |

## Lokale ontwikkeling

Installeer Xcode Command Line Tools, de stabiele versie van Rust, Node.js 24 (net als in CI) en de versie van [pnpm](https://pnpm.io/installation) die in [`package.json`](../package.json) staat. Bekijk de vereisten voor [Tauri](https://v2.tauri.app/start/prerequisites/).

```sh
pnpm install --frozen-lockfile
pnpm tauri dev
```

Controleer de vertalingen, bouw de interface en voer de Rust-tests uit.

```sh
pnpm check:i18n
pnpm build
cargo test --locked --manifest-path src-tauri/Cargo.toml
```

Bouw de app en maak het DMG-bestand op een Mac met Apple silicon. Je vindt ze daarna in respectievelijk `src-tauri/target/release/bundle/macos/` en `src-tauri/target/release/bundle/dmg/`.

```sh
pnpm tauri build --bundles app
python3 -m venv .venv-dmg
.venv-dmg/bin/pip install -r src-tauri/dmg/requirements.txt
.venv-dmg/bin/python src-tauri/dmg/build.py
```

## Meedoen

Gebruik de [GitHub-formulieren](https://github.com/volunteer1024/NodeModulesCleaner/issues/new/choose) in je eigen taal om een fout te melden, een functie voor te stellen, een vertaling te verbeteren of een toegankelijkheidsprobleem te melden. [Meld beveiligingsproblemen vertrouwelijk](https://github.com/volunteer1024/NodeModulesCleaner/security/advisories/new).

[Wijzigingen](CHANGELOG.en.md) · [Bijdragen aan code of vertalingen](CONTRIBUTING.en.md) · [Beveiligingsbeleid](SECURITY.en.md) · [Tests en builds](https://github.com/volunteer1024/NodeModulesCleaner/actions) · [MIT-licentie](../LICENSE)
