# NodeModulesCleaner

[简体中文](../README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · **Italiano** · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md) · [Bahasa Indonesia](README.id.md) · [Tiếng Việt](README.vi.md)

NodeModulesCleaner trova le cartelle `node_modules` sul Mac e mostra lo spazio occupato da ogni progetto. Scegli tu quali cartelle di dipendenze eliminare.

**[Scarica l’ultimo DMG di sviluppo (chip Apple)](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg)** · [Versione stabile](https://github.com/volunteer1024/NodeModulesCleaner/releases/latest) · [Guarda la demo (GIF)](assets/demo.en.gif)

Il programma di installazione e l’app della versione v0.3.0 si chiamano ancora **NodeClean**. L’interfaccia è in cinese semplificato. Le schermate e la demo mostrano progetti di esempio nella versione di sviluppo di **NodeModulesCleaner**, disponibile in 18 lingue.

![I risultati mostrano i percorsi e le dimensioni delle cartelle delle dipendenze di sei progetti. Due cartelle sono selezionate.](assets/scan.en.png)

Nella demo analizziamo `~/Projects` e selezioniamo due cartelle non modificate da almeno 30 giorni. Nella finestra di conferma l’opzione predefinita è **Sposta nel Cestino**. Un clic su **Annulla** lascia tutti i file al loro posto.

## Installazione

È necessario un Mac con chip Apple e macOS 12.3 o versioni successive.

Il [DMG di sviluppo](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg) si aggiorna automaticamente ogni volta che i test e la creazione del pacchetto su `main` vanno a buon fine. Puoi scaricarlo senza accedere a GitHub.

[File di checksum SHA-256](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg.sha256) · [Dettagli della versione preliminare](https://github.com/volunteer1024/NodeModulesCleaner/releases/tag/continuous)

1. Apri il file il cui nome termina con `_aarch64.dmg`.
2. Trascina **NodeModulesCleaner** da sinistra su **Applications** (Applicazioni) a destra. Per usare la tastiera, seleziona NodeModulesCleaner e premi `Command+C` per copiarlo, `Shift+Command+A` per aprire Applicazioni e infine `Command+V` per incollarlo.
3. Al termine della copia, apri NodeModulesCleaner da Applicazioni.

L’app ha una firma ad hoc e non è stata autenticata da Apple. Al primo avvio Gatekeeper potrebbe mostrare un avviso. [Guida Apple per aprire le app in sicurezza](https://support.apple.com/it-it/102445)

## Utilizzo

1. Scegli le cartelle dei progetti e avvia la scansione oppure trascina una o più cartelle dal Finder. Puoi anche eseguire la scansione della cartella Inizio.
2. Cerca per nome del progetto o percorso e ordina per dimensione, data di modifica o percorso. Puoi visualizzare ogni cartella nel Finder.
3. Seleziona le cartelle e verifica i percorsi nella finestra di conferma. Di default le cartelle vengono spostate nel Cestino. Puoi ripristinarle finché non svuoti il Cestino per liberare spazio. **L’eliminazione definitiva è irreversibile.**

## Lingua e accessibilità

L’app compilata da questo repository supporta 18 lingue. Segue le preferenze di sistema e usa l’inglese se nessuna lingua corrisponde. In Impostazioni puoi cambiare lingua, scegliere l’aspetto chiaro o scuro, aumentare il contrasto, ridurre il movimento e impostare le esclusioni dalla scansione. Il file [Install Guide](../src-tauri/dmg/install-guide.html) nel DMG è consultabile offline.

<details>
<summary>Mostra le impostazioni in modalità scura</summary>

![Impostazioni in modalità scura con opzioni per lingua, aspetto, aumento del contrasto e riduzione del movimento.](assets/settings.en.png)

</details>

Premi Tab per passare ai risultati. Usa le frecce su e giù per spostarti, Inizio e Fine per raggiungere la prima e l’ultima riga, la barra spaziatrice per cambiare la selezione e Invio per visualizzare la cartella nel Finder.

`⌘` Command · `⇧` Shift · `⌫` Delete

| Abbreviazione | Azione |
| --- | --- |
| `⌘ ,` | Aprire le impostazioni |
| `⌘ 1` | Tornare alla scansione |
| `⌘ O` | Scegliere le cartelle |
| `⌘ L` | Passare al campo del percorso |
| `⌘ F` | Cercare nei risultati |
| `⌘ R` | Scansionare le cartelle indicate |
| `⇧ ⌘ R` | Scansionare la cartella Inizio |
| `⌘ A` | Selezionare tutti i risultati filtrati |
| `⌘ ⌫` | Aprire la finestra di conferma dell’eliminazione |
| `Esc` | Interrompere la scansione o chiudere una finestra di dialogo |

## Sviluppo locale

Installa Xcode Command Line Tools, Rust stabile, Node.js 24 (come nell’integrazione continua) e la versione di [pnpm](https://pnpm.io/installation) indicata in [`package.json`](../package.json). Consulta i requisiti di [Tauri](https://v2.tauri.app/start/prerequisites/).

```sh
pnpm install --frozen-lockfile
pnpm tauri dev
```

Controlla le traduzioni, compila l’interfaccia ed esegui i test Rust.

```sh
pnpm check:i18n
pnpm build
cargo test --locked --manifest-path src-tauri/Cargo.toml
```

Compila l’app e crea il DMG su un Mac con chip Apple. I file vengono salvati rispettivamente in `src-tauri/target/release/bundle/macos/` e `src-tauri/target/release/bundle/dmg/`.

```sh
pnpm tauri build --bundles app
python3 -m venv .venv-dmg
.venv-dmg/bin/pip install -r src-tauri/dmg/requirements.txt
.venv-dmg/bin/python src-tauri/dmg/build.py
```

## Community

Usa i [moduli di GitHub](https://github.com/volunteer1024/NodeModulesCleaner/issues/new/choose) nella lingua che preferisci per segnalare un bug, proporre una funzionalità, correggere una traduzione o segnalare un problema di accessibilità. Per le vulnerabilità di sicurezza, [invia una segnalazione privata](https://github.com/volunteer1024/NodeModulesCleaner/security/advisories/new).

[Cronologia delle modifiche](CHANGELOG.en.md) · [Contribuisci con codice o traduzioni](CONTRIBUTING.en.md) · [Politica di sicurezza](SECURITY.en.md) · [Test e build](https://github.com/volunteer1024/NodeModulesCleaner/actions) · [Licenza MIT](../LICENSE)
