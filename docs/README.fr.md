# NodeModulesCleaner

[简体中文](../README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · **Français** · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md) · [Bahasa Indonesia](README.id.md) · [Tiếng Việt](README.vi.md)

NodeModulesCleaner repère les dossiers `node_modules` sur votre Mac et affiche l’espace occupé par chaque projet. Vous choisissez les dossiers de dépendances à supprimer.

**[Télécharger le dernier DMG de développement (puce Apple)](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg)** · [Version stable](https://github.com/volunteer1024/NodeModulesCleaner/releases/latest) · [Voir la démo (GIF)](assets/demo.en.gif)

L’installateur et l’application de la version v0.3.0 portent encore le nom **NodeClean**. L’interface est en chinois simplifié. Les captures et la démo présentent des projets fictifs dans la version de développement de **NodeModulesCleaner**, disponible en 18 langues.

![Les résultats affichent le chemin et la taille des dossiers de dépendances de six projets. Deux dossiers sont sélectionnés.](assets/scan.en.png)

Dans la démo, nous analysons `~/Projects` puis sélectionnons deux dossiers inchangés depuis au moins 30 jours. La fenêtre de confirmation propose par défaut **Placer dans la corbeille**. Un clic sur **Annuler** conserve tous les fichiers.

## Installation

Un Mac avec puce Apple sous macOS 12.3 ou version ultérieure est requis.

Le [DMG de développement](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg) est mis à jour automatiquement chaque fois que les tests et la création du paquet réussissent sur `main`. Vous pouvez le télécharger sans vous connecter à GitHub.

[Fichier de somme de contrôle SHA-256](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg.sha256) · [Détails de la préversion](https://github.com/volunteer1024/NodeModulesCleaner/releases/tag/continuous)

1. Ouvrez le fichier dont le nom se termine par `_aarch64.dmg`.
2. Faites glisser **NodeModulesCleaner** à gauche vers **Applications** à droite. Au clavier, sélectionnez NodeModulesCleaner et appuyez sur `Command+C` pour le copier, sur `Shift+Command+A` pour ouvrir Applications, puis sur `Command+V` pour le coller.
3. Une fois la copie terminée, ouvrez NodeModulesCleaner depuis Applications.

L’app porte une signature ad hoc et n’a pas été notariée par Apple. Gatekeeper peut afficher un avertissement à la première ouverture. [Guide d’Apple pour ouvrir des apps en toute sécurité](https://support.apple.com/fr-fr/102445)

## Utilisation

1. Choisissez les dossiers de vos projets et lancez l’analyse, ou faites glisser un ou plusieurs dossiers depuis le Finder. Vous pouvez aussi analyser votre dossier de départ.
2. Recherchez un projet par nom ou par chemin. Triez les résultats par taille, date de modification ou chemin. Chaque dossier peut être affiché dans le Finder.
3. Sélectionnez les dossiers et vérifiez les chemins dans la boîte de dialogue de confirmation. Par défaut, les dossiers vont à la Corbeille. Vous pouvez les restaurer jusqu’à ce que vous vidiez la Corbeille pour libérer de l’espace. **La suppression définitive est irréversible.**

## Langue et accessibilité

L’app compilée depuis ce dépôt prend en charge 18 langues. Elle suit les préférences du système et utilise l’anglais si aucune langue ne correspond. Dans Réglages, changez de langue, choisissez l’apparence claire ou sombre, augmentez le contraste, réduisez les animations et réglez les exclusions de l’analyse. Le fichier [Install Guide](../src-tauri/dmg/install-guide.html) du DMG est consultable hors ligne.

<details>
<summary>Afficher les réglages en mode sombre</summary>

![Réglages en mode sombre avec choix de la langue et de l’apparence, augmentation du contraste et réduction des animations.](assets/settings.en.png)

</details>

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

Installez Xcode Command Line Tools, Rust stable, Node.js 24 (comme dans l’intégration continue) et la version de [pnpm](https://pnpm.io/installation) indiquée dans [`package.json`](../package.json). Consultez les prérequis de [Tauri](https://v2.tauri.app/start/prerequisites/).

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

## Communauté

Remplissez les [formulaires de signalement](https://github.com/volunteer1024/NodeModulesCleaner/issues/new/choose) dans la langue de votre choix pour signaler un bug, proposer une fonctionnalité, corriger une traduction ou signaler un problème d’accessibilité. Merci de [signaler les failles de sécurité en privé](https://github.com/volunteer1024/NodeModulesCleaner/security/advisories/new).

[Historique des modifications](CHANGELOG.en.md) · [Contribuer au code ou aux traductions](CONTRIBUTING.en.md) · [Politique de sécurité](SECURITY.en.md) · [Tests et compilations](https://github.com/volunteer1024/NodeModulesCleaner/actions) · [Licence MIT](../LICENSE)
