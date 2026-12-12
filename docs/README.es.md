# NodeModulesCleaner

[简体中文](../README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · **Español** · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md) · [Bahasa Indonesia](README.id.md) · [Tiếng Việt](README.vi.md)

NodeModulesCleaner busca las carpetas `node_modules` de tu Mac y muestra cuánto espacio ocupa cada proyecto. Tú eliges qué carpetas de dependencias eliminar.

**[Descargar el DMG de desarrollo más reciente (chip de Apple)](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg)** · [Versión estable](https://github.com/volunteer1024/NodeModulesCleaner/releases/latest) · [Ver la demostración (GIF)](assets/demo.en.gif)

El instalador y la aplicación de la versión v0.3.0 conservan el nombre **NodeClean** y la interfaz está en chino simplificado. Las capturas y la demostración muestran proyectos de ejemplo en la versión de desarrollo de **NodeModulesCleaner**, disponible en 18 idiomas.

![El análisis muestra las rutas y tamaños de las carpetas de dependencias de seis proyectos. Hay dos seleccionadas.](assets/scan.en.png)

En la demostración analizamos `~/Projects` y seleccionamos dos carpetas sin cambios desde hace al menos 30 días. El cuadro de confirmación muestra la opción predeterminada **Trasladar a la papelera**. Pulsamos **Cancelar** para conservar todos los archivos.

## Instalación

Se necesita un Mac con chip de Apple y macOS 12.3 o posterior.

El [DMG de desarrollo](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg) se actualiza automáticamente cada vez que terminan con éxito las pruebas y el empaquetado en `main`. Puedes descargarlo sin iniciar sesión en GitHub.

[Archivo de suma de verificación SHA-256](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg.sha256) · [Detalles de la versión preliminar](https://github.com/volunteer1024/NodeModulesCleaner/releases/tag/continuous)

1. Abre el archivo cuyo nombre termina en `_aarch64.dmg`.
2. Arrastra **NodeModulesCleaner** de la izquierda a **Applications** (Aplicaciones), a la derecha. Para usar el teclado, selecciona NodeModulesCleaner y pulsa `Command+C` para copiarlo, `Shift+Command+A` para abrir Aplicaciones y `Command+V` para pegarlo.
3. Cuando termine la copia, abre NodeModulesCleaner desde Aplicaciones.

La app tiene una firma ad hoc y Apple no la ha certificado. Gatekeeper puede mostrar un aviso la primera vez que la abras. [Guía de Apple para abrir apps de forma segura](https://support.apple.com/es-es/102445)

## Uso

1. Elige las carpetas de tus proyectos e inicia el análisis, o arrastra una o varias carpetas desde el Finder. También puedes analizar tu carpeta de inicio.
2. Busca por nombre de proyecto o ruta y ordena por tamaño, fecha de modificación o ruta. Puedes mostrar cada carpeta en el Finder.
3. Selecciona las carpetas y revisa sus rutas en el cuadro de confirmación. Por omisión se trasladan a la Papelera. Puedes restaurarlas hasta que vacíes la Papelera para liberar espacio. **La eliminación permanente no se puede deshacer.**

## Idioma y accesibilidad

La app compilada desde este repositorio admite 18 idiomas. Sigue las preferencias del sistema y usa el inglés si no hay coincidencias. En Ajustes puedes cambiar el idioma, elegir el modo claro u oscuro, aumentar el contraste, reducir el movimiento y ajustar las exclusiones del análisis. El archivo [Install Guide](../src-tauri/dmg/install-guide.html) del DMG se puede consultar sin conexión.

<details>
<summary>Ver los ajustes en modo oscuro</summary>

![Ajustes en modo oscuro con opciones de idioma, aspecto, aumento del contraste y reducción del movimiento.](assets/settings.en.png)

</details>

Pulsa Tab para ir a los resultados. Usa las flechas arriba y abajo para moverte, Inicio y Fin para ir a la primera o última fila, la barra espaciadora para cambiar la selección y Retorno para ver la carpeta en el Finder.

`⌘` Command · `⇧` Shift · `⌫` Delete

| Atajo | Acción |
| --- | --- |
| `⌘ ,` | Abrir Ajustes |
| `⌘ 1` | Volver al análisis |
| `⌘ O` | Elegir carpetas |
| `⌘ L` | Ir al campo de ruta |
| `⌘ F` | Buscar en los resultados |
| `⌘ R` | Analizar las carpetas indicadas |
| `⇧ ⌘ R` | Analizar la carpeta de inicio |
| `⌘ A` | Seleccionar todos los resultados filtrados |
| `⌘ ⌫` | Abrir la confirmación de eliminación |
| `Esc` | Detener el análisis o cerrar un cuadro de diálogo |

## Desarrollo local

Instala Xcode Command Line Tools, Rust estable, Node.js 24 (como en la integración continua) y la versión de [pnpm](https://pnpm.io/installation) indicada en [`package.json`](../package.json). Consulta los requisitos de [Tauri](https://v2.tauri.app/start/prerequisites/).

```sh
pnpm install --frozen-lockfile
pnpm tauri dev
```

Comprueba las traducciones, compila la interfaz y ejecuta las pruebas de Rust.

```sh
pnpm check:i18n
pnpm build
cargo test --locked --manifest-path src-tauri/Cargo.toml
```

Compila la app y crea el DMG en un Mac con chip de Apple. Se guardan en `src-tauri/target/release/bundle/macos/` y `src-tauri/target/release/bundle/dmg/`, respectivamente.

```sh
pnpm tauri build --bundles app
python3 -m venv .venv-dmg
.venv-dmg/bin/pip install -r src-tauri/dmg/requirements.txt
.venv-dmg/bin/python src-tauri/dmg/build.py
```

## Comunidad

Usa los [formularios de GitHub](https://github.com/volunteer1024/NodeModulesCleaner/issues/new/choose) en el idioma que prefieras para informar de un error, proponer una función, corregir una traducción o señalar un problema de accesibilidad. Por favor, [comunica las vulnerabilidades de seguridad en privado](https://github.com/volunteer1024/NodeModulesCleaner/security/advisories/new).

[Historial de cambios](CHANGELOG.en.md) · [Contribuir con código o traducciones](CONTRIBUTING.en.md) · [Política de seguridad](SECURITY.en.md) · [Pruebas y compilaciones](https://github.com/volunteer1024/NodeModulesCleaner/actions) · [Licencia MIT](../LICENSE)
