# NodeClean

[简体中文](../README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [日本語](README.ja.md) · **한국어** · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md) · [Bahasa Indonesia](README.id.md) · [Tiếng Việt](README.vi.md)

NodeClean은 Mac에서 `node_modules` 폴더를 찾아 프로젝트별 사용 공간을 보여 줍니다. 삭제할 의존성 폴더는 직접 선택할 수 있습니다.

## 설치

Apple Silicon이 탑재되고 macOS 12.3 이상이 설치된 Mac이 필요합니다.

1. [GitHub Releases](https://github.com/volunteer1024/NodeClean/releases/latest)에서 이름이 `_aarch64.dmg`로 끝나는 파일을 다운로드하여 엽니다.
2. 왼쪽의 **NodeClean**을 오른쪽의 **Applications**(응용 프로그램)로 드래그합니다. 키보드를 사용하려면 NodeClean을 선택하고 `Command+C`로 복사한 다음 `Shift+Command+A`로 응용 프로그램 폴더를 열고 `Command+V`로 붙여넣습니다.
3. 복사가 끝나면 응용 프로그램에서 NodeClean을 엽니다.

이 앱은 ad hoc 방식으로 서명되었으며 Apple의 공증을 받지 않았습니다. 처음 열 때 Gatekeeper가 경고를 표시할 수 있습니다. [앱을 안전하게 여는 방법에 관한 Apple 안내](https://support.apple.com/ko-kr/102445)

## 사용 방법

1. 프로젝트 폴더를 선택하고 스캔을 시작하거나 Finder에서 하나 이상의 폴더를 드래그합니다. 홈 폴더도 스캔할 수 있습니다.
2. 프로젝트 이름이나 경로로 검색하고 크기, 수정일 또는 경로순으로 정렬합니다. 각 폴더는 Finder에서 볼 수 있습니다.
3. 삭제할 폴더를 선택하고 확인 대화상자에서 경로를 확인합니다. 기본 설정은 휴지통으로 이동하는 것입니다. 휴지통을 비우기 전에는 복원할 수 있고 비우면 공간이 확보됩니다. **영구 삭제는 되돌릴 수 없습니다.**

## 언어 및 손쉬운 사용

이 저장소에서 빌드한 앱은 18개 언어를 지원합니다. 시스템의 선호 언어를 따르며 지원하는 언어가 없으면 영어로 표시합니다. 설정에서 언어, 라이트 또는 다크 모드, 대비 증가, 동작 줄이기 및 스캔 제외 항목을 조정할 수 있습니다. DMG의 [Install Guide](../src-tauri/dmg/install-guide.html)는 오프라인에서 읽을 수 있습니다.

Tab으로 결과 목록에 초점을 맞춥니다. 위아래 화살표로 이동하고 Home과 End로 첫 행과 마지막 행으로 이동합니다. 스페이스 바로 선택을 전환하고 Return으로 Finder에서 폴더를 봅니다.

`⌘` Command · `⇧` Shift · `⌫` Delete

| 단축키 | 동작 |
| --- | --- |
| `⌘ ,` | 설정 열기 |
| `⌘ 1` | 스캔 화면으로 돌아가기 |
| `⌘ O` | 폴더 선택 |
| `⌘ L` | 경로 입력란에 초점 맞추기 |
| `⌘ F` | 결과 검색 |
| `⌘ R` | 현재 대상 스캔 |
| `⇧ ⌘ R` | 홈 폴더 스캔 |
| `⌘ A` | 필터링된 결과 모두 선택 |
| `⌘ ⌫` | 삭제 확인 대화상자 열기 |
| `Esc` | 스캔 중지 또는 대화상자 닫기 |

## 로컬 개발

Xcode Command Line Tools, Rust 안정 버전, Node.js 22 이상 및 [`package.json`](../package.json)에서 지정한 버전의 [pnpm](https://pnpm.io/installation)을 설치합니다. [Tauri](https://v2.tauri.app/start/prerequisites/) 사전 요구 사항을 참조하세요.

```sh
pnpm install --frozen-lockfile
pnpm tauri dev
```

번역을 확인하고 프런트엔드를 빌드한 뒤 Rust 테스트를 실행합니다.

```sh
pnpm check:i18n
pnpm build
cargo test --locked --manifest-path src-tauri/Cargo.toml
```

Apple Silicon Mac에서 앱을 빌드하고 DMG를 만듭니다. 각각 `src-tauri/target/release/bundle/macos/` 및 `src-tauri/target/release/bundle/dmg/`에 저장됩니다.

```sh
pnpm tauri build --bundles app
python3 -m venv .venv-dmg
.venv-dmg/bin/pip install -r src-tauri/dmg/requirements.txt
.venv-dmg/bin/python src-tauri/dmg/build.py
```
