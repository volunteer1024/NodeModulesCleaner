# NodeModulesCleaner

[简体中文](../README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru.md) · [Nederlands](README.nl.md) · **Polski** · [Türkçe](README.tr.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md) · [Bahasa Indonesia](README.id.md) · [Tiếng Việt](README.vi.md)

NodeModulesCleaner wyszukuje na Macu foldery `node_modules` i pokazuje, ile miejsca zajmuje każdy projekt. Ty wybierasz foldery zależności do usunięcia.

**[Pobierz najnowszą wersję rozwojową (układ Apple, DMG)](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg)** · [Wersja stabilna](https://github.com/volunteer1024/NodeModulesCleaner/releases/latest) · [Zobacz demonstrację (GIF)](assets/demo.en.gif)

Instalator i aplikacja w wersji v0.3.0 nadal noszą nazwę **NodeClean**. Interfejs jest w języku chińskim uproszczonym. Zrzuty ekranu i demonstracja przedstawiają przykładowe projekty w wersji rozwojowej **NodeModulesCleaner**, która obsługuje 18 języków.

![Wyniki skanowania zawierają ścieżki i rozmiary folderów zależności sześciu projektów. Zaznaczono dwa foldery.](assets/scan.en.png)

W demonstracji skanujemy `~/Projects` i zaznaczamy dwa foldery niezmieniane od co najmniej 30 dni. W oknie potwierdzenia domyślnie zaznaczona jest opcja „Przenieś do Kosza”. Wybieramy „Anuluj”, więc wszystkie pliki pozostają na miejscu.

## Instalacja

Wymagany jest Mac z układem Apple i systemem macOS 12.3 lub nowszym.

[Plik DMG wersji rozwojowej](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg) aktualizuje się automatycznie po każdym pomyślnym zakończeniu testów i tworzenia pakietu w gałęzi `main`. Możesz go pobrać bez logowania do serwisu GitHub.

[Plik z sumą kontrolną SHA-256](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg.sha256) · [Szczegóły wersji wstępnej](https://github.com/volunteer1024/NodeModulesCleaner/releases/tag/continuous)

1. Otwórz plik o nazwie kończącej się na `_aarch64.dmg`.
2. Przeciągnij **NodeModulesCleaner** z lewej strony do folderu **Applications** (Aplikacje) po prawej stronie. Aby użyć klawiatury, zaznacz NodeModulesCleaner i naciśnij `Command+C`, aby skopiować aplikację, `Shift+Command+A`, aby otworzyć folder Aplikacje, a następnie `Command+V`, aby ją wkleić.
3. Po zakończeniu kopiowania otwórz NodeModulesCleaner z folderu Aplikacje.

Aplikacja ma podpis ad hoc i nie przeszła procesu notaryzacji przez Apple. Przy pierwszym uruchomieniu Gatekeeper może wyświetlić ostrzeżenie. [Poradnik Apple dotyczący bezpiecznego otwierania aplikacji](https://support.apple.com/pl-pl/102445)

## Korzystanie z aplikacji

1. Wybierz foldery projektów i rozpocznij skanowanie lub przeciągnij jeden albo kilka folderów z Findera. Możesz też przeskanować folder domowy.
2. Szukaj według nazwy projektu lub ścieżki. Sortuj według rozmiaru, daty modyfikacji lub ścieżki. Każdy folder możesz pokazać w Finderze.
3. Zaznacz foldery i sprawdź ścieżki w oknie potwierdzenia. Domyślnie foldery trafiają do Kosza. Możesz je przywrócić do chwili opróżnienia Kosza w celu zwolnienia miejsca. **Trwałego usunięcia nie można cofnąć.**

## Język i dostępność

Aplikacja zbudowana z tego repozytorium obsługuje 18 języków. Uwzględnia preferencje systemowe, a gdy żaden język nie pasuje, używa angielskiego. W ustawieniach możesz zmienić język, wybrać jasny lub ciemny wygląd, zwiększyć kontrast, ograniczyć ruch i ustawić wykluczenia ze skanowania. Obraz DMG zawiera instrukcję [Install Guide](../src-tauri/dmg/install-guide.html) dostępną offline.

<details>
<summary>Pokaż ustawienia w trybie ciemnym</summary>

![Ustawienia w trybie ciemnym z wyborem języka i wyglądu oraz opcjami zwiększenia kontrastu i ograniczenia ruchu.](assets/settings.en.png)

</details>

Klawisz Tab przenosi fokus do wyników. Strzałki w górę i w dół zmieniają wiersz, a Home i End przenoszą na początek i koniec listy. Spacja zmienia zaznaczenie, a Return pokazuje folder w Finderze.

`⌘` Command · `⇧` Shift · `⌫` Delete

| Skrót | Działanie |
| --- | --- |
| `⌘ ,` | Otwórz ustawienia |
| `⌘ 1` | Wróć do skanowania |
| `⌘ O` | Wybierz foldery |
| `⌘ L` | Przejdź do pola ścieżki |
| `⌘ F` | Przeszukaj wyniki |
| `⌘ R` | Skanuj wskazane foldery |
| `⇧ ⌘ R` | Skanuj folder domowy |
| `⌘ A` | Zaznacz wszystkie przefiltrowane wyniki |
| `⌘ ⌫` | Otwórz okno potwierdzenia usunięcia |
| `Esc` | Zatrzymaj skanowanie lub zamknij okno dialogowe |

## Programowanie lokalne

Zainstaluj Xcode Command Line Tools, stabilną wersję Rust, Node.js 24 (jak w CI) oraz wersję [pnpm](https://pnpm.io/installation) wskazaną w [`package.json`](../package.json). Sprawdź wymagania [Tauri](https://v2.tauri.app/start/prerequisites/).

```sh
pnpm install --frozen-lockfile
pnpm tauri dev
```

Sprawdź tłumaczenia, zbuduj interfejs i uruchom testy Rust.

```sh
pnpm check:i18n
pnpm build
cargo test --locked --manifest-path src-tauri/Cargo.toml
```

Zbuduj aplikację i obraz DMG na Macu z układem Apple. Wyniki znajdziesz odpowiednio w `src-tauri/target/release/bundle/macos/` i `src-tauri/target/release/bundle/dmg/`.

```sh
pnpm tauri build --bundles app
python3 -m venv .venv-dmg
.venv-dmg/bin/pip install -r src-tauri/dmg/requirements.txt
.venv-dmg/bin/python src-tauri/dmg/build.py
```

## Społeczność

W [formularzach na GitHubie](https://github.com/volunteer1024/NodeModulesCleaner/issues/new/choose) możesz w wybranym języku zgłosić błąd, zaproponować funkcję, poprawić tłumaczenie lub zgłosić problem z dostępnością. [Luki w zabezpieczeniach zgłaszaj prywatnie](https://github.com/volunteer1024/NodeModulesCleaner/security/advisories/new).

[Historia zmian](CHANGELOG.en.md) · [Pomóż w tworzeniu kodu lub tłumaczeń](CONTRIBUTING.en.md) · [Zasady bezpieczeństwa](SECURITY.en.md) · [Testy i kompilacje](https://github.com/volunteer1024/NodeModulesCleaner/actions) · [Licencja MIT](../LICENSE)
