# NodeModulesCleaner

[简体中文](../README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · **Português (Brasil)** · [Русский](README.ru.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md) · [Bahasa Indonesia](README.id.md) · [Tiếng Việt](README.vi.md)

O NodeModulesCleaner encontra as pastas `node_modules` no Mac e mostra quanto espaço cada projeto ocupa. Você escolhe quais pastas de dependências apagar.

**[Baixar o DMG de desenvolvimento mais recente (chip da Apple)](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg)** · [Versão estável](https://github.com/volunteer1024/NodeModulesCleaner/releases/latest) · [Ver demonstração (GIF)](assets/demo.en.gif)

O instalador e o app da versão v0.3.0 ainda se chamam **NodeClean**. A interface está em chinês simplificado. As capturas de tela e a demonstração mostram projetos de exemplo na versão de desenvolvimento do **NodeModulesCleaner**, disponível em 18 idiomas.

![Os resultados mostram o caminho e o tamanho das pastas de dependências de seis projetos. Duas pastas estão selecionadas.](assets/scan.en.png)

Na demonstração, analisamos `~/Projects` e selecionamos duas pastas sem alterações há pelo menos 30 dias. A opção padrão na janela de confirmação é **Mover para o Lixo**. Clicamos em **Cancelar** para manter todos os arquivos no lugar.

## Instalação

É necessário um Mac com chip da Apple e macOS 12.3 ou posterior.

O [DMG de desenvolvimento](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg) é atualizado automaticamente sempre que os testes e o empacotamento na branch `main` terminam com sucesso. Você pode baixá-lo sem fazer login no GitHub.

[Arquivo de soma de verificação SHA-256](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg.sha256) · [Detalhes da pré-versão](https://github.com/volunteer1024/NodeModulesCleaner/releases/tag/continuous)

1. Abra o arquivo cujo nome termina em `_aarch64.dmg`.
2. Arraste o **NodeModulesCleaner** à esquerda para **Applications** (Aplicativos) à direita. Para usar o teclado, selecione o NodeModulesCleaner, pressione `Command+C` para copiar, `Shift+Command+A` para abrir Aplicativos e `Command+V` para colar.
3. Quando a cópia terminar, abra o NodeModulesCleaner na pasta Aplicativos.

O app tem uma assinatura ad hoc e não foi autenticado pela Apple. O Gatekeeper pode mostrar um aviso na primeira vez que você o abrir. [Guia da Apple para abrir apps com segurança](https://support.apple.com/pt-br/102445)

## Como usar

1. Escolha as pastas dos projetos e inicie a análise ou arraste uma ou mais pastas do Finder. Você também pode analisar a pasta pessoal.
2. Busque pelo nome do projeto ou pelo caminho e ordene por tamanho, data de modificação ou caminho. É possível mostrar cada pasta no Finder.
3. Selecione as pastas e confira os caminhos na janela de confirmação. Por padrão, as pastas vão para o Lixo. Você pode recuperá-las até esvaziar o Lixo para liberar espaço. **A exclusão permanente não pode ser desfeita.**

## Idioma e acessibilidade

O app compilado a partir deste repositório oferece 18 idiomas. Ele segue as preferências do sistema e usa o inglês se nenhum idioma corresponder. Nos Ajustes, você pode mudar o idioma, escolher a aparência clara ou escura, aumentar o contraste, reduzir o movimento e configurar as exclusões da análise. O arquivo [Install Guide](../src-tauri/dmg/install-guide.html) do DMG pode ser consultado sem conexão.

<details>
<summary>Ver os ajustes no modo escuro</summary>

![Tela de ajustes no modo escuro com opções de idioma, aparência, aumento de contraste e redução de movimento.](assets/settings.en.png)

</details>

Pressione Tab para ir aos resultados. Use as setas para cima e para baixo para navegar, Home e End para ir à primeira e à última linha, a barra de espaço para alterar a seleção e Return para mostrar a pasta no Finder.

`⌘` Command · `⇧` Shift · `⌫` Delete

| Atalho | Ação |
| --- | --- |
| `⌘ ,` | Abrir os ajustes |
| `⌘ 1` | Voltar à tela de análise |
| `⌘ O` | Escolher pastas |
| `⌘ L` | Ir ao campo de caminho |
| `⌘ F` | Buscar nos resultados |
| `⌘ R` | Analisar os locais atuais |
| `⇧ ⌘ R` | Analisar a pasta pessoal |
| `⌘ A` | Selecionar todos os resultados filtrados |
| `⌘ ⌫` | Abrir a confirmação de exclusão |
| `Esc` | Parar a análise ou fechar uma caixa de diálogo |

## Desenvolvimento local

Instale Xcode Command Line Tools, Rust estável, Node.js 24 (como na integração contínua) e a versão do [pnpm](https://pnpm.io/installation) indicada em [`package.json`](../package.json). Consulte os pré-requisitos do [Tauri](https://v2.tauri.app/start/prerequisites/).

```sh
pnpm install --frozen-lockfile
pnpm tauri dev
```

Verifique as traduções, compile a interface e execute os testes do Rust.

```sh
pnpm check:i18n
pnpm build
cargo test --locked --manifest-path src-tauri/Cargo.toml
```

Compile o app e crie o DMG em um Mac com chip da Apple. As pastas de saída são `src-tauri/target/release/bundle/macos/` e `src-tauri/target/release/bundle/dmg/`, respectivamente.

```sh
pnpm tauri build --bundles app
python3 -m venv .venv-dmg
.venv-dmg/bin/pip install -r src-tauri/dmg/requirements.txt
.venv-dmg/bin/python src-tauri/dmg/build.py
```

## Comunidade

Preencha os [formulários do GitHub](https://github.com/volunteer1024/NodeModulesCleaner/issues/new/choose) no idioma de sua preferência para relatar um erro, sugerir uma funcionalidade, corrigir uma tradução ou apontar um problema de acessibilidade. Para vulnerabilidades de segurança, [envie um relato privado](https://github.com/volunteer1024/NodeModulesCleaner/security/advisories/new).

[Histórico de alterações](CHANGELOG.en.md) · [Contribuir com código ou traduções](CONTRIBUTING.en.md) · [Política de segurança](SECURITY.en.md) · [Testes e compilações](https://github.com/volunteer1024/NodeModulesCleaner/actions) · [Licença MIT](../LICENSE)
