# NodeModulesCleaner

[简体中文](../README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Português (Brasil)](README.pt-BR.md) · **Русский** · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md) · [Bahasa Indonesia](README.id.md) · [Tiếng Việt](README.vi.md)

NodeModulesCleaner находит папки `node_modules` на Mac и показывает, сколько места занимает каждый проект. Вы сами выбираете, какие папки с зависимостями удалить.

**[Скачать последнюю тестовую сборку (чип Apple, DMG)](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg)** · [Стабильная версия](https://github.com/volunteer1024/NodeModulesCleaner/releases/latest) · [Посмотреть демонстрацию (GIF)](assets/demo.en.gif)

Установщик и приложение версии v0.3.0 по-прежнему называются **NodeClean**. Язык интерфейса — упрощённый китайский. На снимках экрана и в демонстрации показаны примеры проектов в предварительной сборке **NodeModulesCleaner**, которая поддерживает 18 языков.

![В результатах поиска видны пути и размеры папок зависимостей шести проектов. Выбраны две папки.](assets/scan.en.png)

В демонстрации мы сканируем `~/Projects` и выбираем две папки, которые не менялись как минимум 30 дней. В окне подтверждения по умолчанию выбрано «Переместить в Корзину». Нажимаем «Отменить», и все файлы остаются на месте.

## Установка

Требуется Mac с чипом Apple и macOS 12.3 или новее.

[DMG тестовой сборки](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg) обновляется автоматически после каждого успешного тестирования и создания пакета в ветке `main`. Для скачивания не нужно входить в GitHub.

[Файл с контрольной суммой SHA-256](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg.sha256) · [Сведения о предварительной версии](https://github.com/volunteer1024/NodeModulesCleaner/releases/tag/continuous)

1. Откройте файл, имя которого заканчивается на `_aarch64.dmg`.
2. Перетащите **NodeModulesCleaner** слева в папку **Applications** («Программы») справа. Для установки с клавиатуры выберите NodeModulesCleaner, нажмите `Command+C`, чтобы скопировать приложение, затем `Shift+Command+A`, чтобы открыть папку «Программы», и `Command+V`, чтобы вставить его.
3. Когда копирование завершится, откройте NodeModulesCleaner из папки «Программы».

У приложения подпись ad hoc. Оно не прошло нотариальное заверение Apple. При первом запуске Gatekeeper может вывести предупреждение. [Рекомендации Apple по безопасному открытию приложений](https://support.apple.com/ru-ru/102445)

## Как пользоваться

1. Выберите папки проектов и запустите сканирование или перетащите одну или несколько папок из Finder. Можно также проверить домашнюю папку.
2. Ищите проекты по имени или пути. Сортируйте по размеру, дате изменения или пути. Любую папку можно показать в Finder.
3. Выберите папки и проверьте пути в окне подтверждения. По умолчанию папки перемещаются в Корзину. Их можно восстановить, пока вы не очистите Корзину, чтобы освободить место. **Безвозвратное удаление отменить нельзя.**

## Язык и универсальный доступ

Сборки из этого репозитория поддерживают 18 языков. Приложение учитывает языковые настройки системы и использует английский, если подходящего языка нет. В настройках можно менять язык, выбирать светлое или тёмное оформление, повышать контрастность, уменьшать движение и задавать исключения для сканирования. В образе DMG есть автономная инструкция [Install Guide](../src-tauri/dmg/install-guide.html).

<details>
<summary>Посмотреть настройки в тёмном режиме</summary>

![Настройки в тёмном режиме с выбором языка, оформления, повышенной контрастности и уменьшения движения.](assets/settings.en.png)

</details>

Клавиша Tab переводит фокус на результаты. Стрелки вверх и вниз перемещают фокус по строкам, Home и End переводят его на первую и последнюю строку. Пробел меняет выделение, Return показывает папку в Finder.

`⌘` Command · `⇧` Shift · `⌫` Delete

| Сочетание клавиш | Действие |
| --- | --- |
| `⌘ ,` | Открыть настройки |
| `⌘ 1` | Вернуться к сканированию |
| `⌘ O` | Выбрать папки |
| `⌘ L` | Перейти в поле пути |
| `⌘ F` | Поиск по результатам |
| `⌘ R` | Проверить выбранные папки |
| `⇧ ⌘ R` | Проверить домашнюю папку |
| `⌘ A` | Выбрать все отфильтрованные результаты |
| `⌘ ⌫` | Открыть окно подтверждения удаления |
| `Esc` | Остановить сканирование или закрыть диалоговое окно |

## Локальная разработка

Установите Xcode Command Line Tools, стабильную версию Rust, Node.js 24 (как в CI) и версию [pnpm](https://pnpm.io/installation), указанную в [`package.json`](../package.json). См. требования [Tauri](https://v2.tauri.app/start/prerequisites/).

```sh
pnpm install --frozen-lockfile
pnpm tauri dev
```

Проверьте переводы, соберите интерфейс и запустите тесты Rust.

```sh
pnpm check:i18n
pnpm build
cargo test --locked --manifest-path src-tauri/Cargo.toml
```

Соберите приложение и образ DMG на Mac с чипом Apple. Результаты сохраняются в `src-tauri/target/release/bundle/macos/` и `src-tauri/target/release/bundle/dmg/` соответственно.

```sh
pnpm tauri build --bundles app
python3 -m venv .venv-dmg
.venv-dmg/bin/pip install -r src-tauri/dmg/requirements.txt
.venv-dmg/bin/python src-tauri/dmg/build.py
```

## Сообщество

В [формах обратной связи](https://github.com/volunteer1024/NodeModulesCleaner/issues/new/choose) можно на удобном вам языке сообщить об ошибке, предложить функцию, исправить перевод или указать на проблему с доступностью. [Об уязвимостях сообщайте конфиденциально](https://github.com/volunteer1024/NodeModulesCleaner/security/advisories/new).

[История изменений](CHANGELOG.en.md) · [Помочь с кодом или переводом](CONTRIBUTING.en.md) · [Политика безопасности](SECURITY.en.md) · [Тесты и сборки](https://github.com/volunteer1024/NodeModulesCleaner/actions) · [Лицензия MIT](../LICENSE)
