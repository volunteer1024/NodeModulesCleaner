# NodeClean

[简体中文](../README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · **Français** · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md) · [Bahasa Indonesia](README.id.md) · [Tiếng Việt](README.vi.md)

NodeClean repère les dossiers `node_modules` sur votre Mac et affiche l’espace occupé par chaque projet. Vous choisissez les dossiers de dépendances à supprimer.

## Installation

Un Mac avec puce Apple sous macOS 12.3 ou version ultérieure est requis.

1. Sur [GitHub Releases](https://github.com/volunteer1024/NodeClean/releases/latest), téléchargez le fichier dont le nom se termine par `_aarch64.dmg`, puis ouvrez-le.
2. Faites glisser **NodeClean** à gauche vers **Applications** à droite. Au clavier, sélectionnez NodeClean et appuyez sur `Command+C` pour le copier, sur `Shift+Command+A` pour ouvrir Applications, puis sur `Command+V` pour le coller.
3. Une fois la copie terminée, ouvrez NodeClean depuis Applications.

L’app porte une signature ad hoc et n’a pas été notariée par Apple. Gatekeeper peut afficher un avertissement à la première ouverture. [Guide d’Apple pour ouvrir des apps en toute sécurité](https://support.apple.com/fr-fr/102445)

## Utilisation

1. Choisissez les dossiers de vos projets et lancez l’analyse, ou faites glisser un ou plusieurs dossiers depuis le Finder. Vous pouvez aussi analyser votre dossier de départ.
2. Recherchez un projet par nom ou par chemin. Triez les résultats par taille, date de modification ou chemin. Chaque dossier peut être affiché dans le Finder.
3. Sélectionnez les dossiers et vérifiez les chemins dans la boîte de dialogue de confirmation. Par défaut, les dossiers vont à la Corbeille. Vous pouvez les restaurer jusqu’à ce que vous vidiez la Corbeille pour libérer de l’espace. **La suppression définitive est irréversible.**

## Langue et accessibilité

L’app compilée depuis ce dépôt prend en charge 18 langues. Elle suit les préférences du système et utilise l’anglais si aucune langue ne correspond. Dans Réglages, changez de langue, choisissez l’apparence claire ou sombre, augmentez le contraste, réduisez les animations et réglez les exclusions de l’analyse. Le fichier [Install Guide](../src-tauri/dmg/install-guide.html) du DMG est consultable hors ligne.

Appuyez sur Tab pour atteindre les résultats. Utilisez les flèches haut et bas pour vous déplacer, Début et Fin pour atteindre la première ou la dernière ligne, Espace pour changer la sélection et Retour pour afficher le dossier dans le Finder.

`⌘` Command · `⇧` Shift · `⌫` Delete

| Raccourci | Action |
| --- | --- |
| `⌘ ,` | Ouvrir les réglages |
| `⌘ 1` | Revenir à l’analyse |
| `⌘ O` | Choisir des dossiers |
| `⌘ L` | Accéder au champ du chemin |
| `⌘ F` | Rechercher dans les résultats |
| `⌘ R` | Analyser les dossiers indiqués |
| `⇧ ⌘ R` | Analyser le dossier de départ |
| `⌘ A` | Sélectionner tous les résultats filtrés |
| `⌘ ⌫` | Ouvrir la confirmation de suppression |
| `Esc` | Arrêter l’analyse ou fermer une boîte de dialogue |

## Développement local

Installez Xcode Command Line Tools, Rust stable, Node.js 22 ou version ultérieure et la version de [pnpm](https://pnpm.io/installation) indiquée dans [`package.json`](../package.json). Consultez les prérequis de [Tauri](https://v2.tauri.app/start/prerequisites/).

```sh
pnpm install --frozen-lockfile
pnpm tauri dev
```

Vérifiez les traductions, compilez l’interface et lancez les tests Rust.

```sh
pnpm check:i18n
pnpm build
cargo test --locked --manifest-path src-tauri/Cargo.toml
```

Compilez l’app et créez le DMG sur un Mac avec puce Apple. Ils sont enregistrés respectivement dans `src-tauri/target/release/bundle/macos/` et `src-tauri/target/release/bundle/dmg/`.

```sh
pnpm tauri build --bundles app
python3 -m venv .venv-dmg
.venv-dmg/bin/pip install -r src-tauri/dmg/requirements.txt
.venv-dmg/bin/python src-tauri/dmg/build.py
```
