# NodeModulesCleaner

[简体中文](../README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [日本語](README.ja.md) · **한국어** · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md) · [Bahasa Indonesia](README.id.md) · [Tiếng Việt](README.vi.md)

NodeModulesCleaner는 Mac에서 `node_modules` 폴더를 찾아 프로젝트별 사용 공간을 보여 줍니다. 삭제할 의존성 폴더는 직접 선택할 수 있습니다.

**[최신 개발 버전 DMG 다운로드(Apple Silicon)](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg)** · [정식 버전](https://github.com/volunteer1024/NodeModulesCleaner/releases/latest) · [사용 예시 보기(GIF)](assets/demo.en.gif)

정식 버전 v0.3.0의 설치 파일과 앱 이름은 여전히 **NodeClean**이며 인터페이스는 중국어 간체입니다. 스크린샷과 데모에서는 18개 언어를 지원하는 **NodeModulesCleaner** 개발 버전으로 예제 프로젝트를 스캔합니다.

![프로젝트 6개의 의존성 폴더 경로와 크기가 표시된 스캔 결과에서 2개가 선택되어 있습니다.](assets/scan.en.png)

데모에서는 `~/Projects`를 스캔한 후 30일 이상 수정되지 않은 폴더 2개를 선택합니다. 확인 창에서 기본 옵션인 ‘휴지통으로 이동’을 확인한 후 ‘취소’를 눌러 모든 파일을 그대로 둡니다.

## 설치

Apple Silicon이 탑재되고 macOS 12.3 이상이 설치된 Mac이 필요합니다.

`main` 브랜치에서 테스트와 패키징이 성공할 때마다 [개발 버전 DMG](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg)가 자동으로 업데이트됩니다. GitHub에 로그인하지 않아도 다운로드할 수 있습니다.

[SHA-256 체크섬 파일](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg.sha256) · [사전 릴리스 정보](https://github.com/volunteer1024/NodeModulesCleaner/releases/tag/continuous)

1. 이름이 `_aarch64.dmg`로 끝나는 디스크 이미지를 엽니다.
2. 왼쪽의 **NodeModulesCleaner**를 오른쪽의 **Applications**(응용 프로그램)로 드래그합니다. 키보드를 사용하려면 NodeModulesCleaner를 선택하고 `Command+C`로 복사한 다음 `Shift+Command+A`로 응용 프로그램 폴더를 열고 `Command+V`로 붙여넣습니다.
3. 복사가 끝나면 응용 프로그램에서 NodeModulesCleaner를 엽니다.

이 앱은 ad hoc 방식으로 서명되었으며 Apple의 공증을 받지 않았습니다. 처음 열 때 Gatekeeper가 경고를 표시할 수 있습니다. [앱을 안전하게 여는 방법에 관한 Apple 안내](https://support.apple.com/ko-kr/102445)

## 사용 방법

1. 프로젝트 폴더를 선택하고 스캔을 시작하거나 Finder에서 하나 이상의 폴더를 드래그합니다. 홈 폴더도 스캔할 수 있습니다.
2. 프로젝트 이름이나 경로로 검색하고 크기, 수정일 또는 경로순으로 정렬합니다. 각 폴더는 Finder에서 볼 수 있습니다.
3. 삭제할 폴더를 선택하고 확인 대화상자에서 경로를 확인합니다. 기본 설정은 휴지통으로 이동하는 것입니다. 휴지통을 비우기 전에는 복원할 수 있고 비우면 공간이 확보됩니다. **영구 삭제는 되돌릴 수 없습니다.**

## 언어 및 손쉬운 사용

이 저장소에서 빌드한 앱은 18개 언어를 지원합니다. 시스템의 선호 언어를 따르며 지원하는 언어가 없으면 영어로 표시합니다. 설정에서 언어, 라이트 또는 다크 모드, 대비 증가, 동작 줄이기 및 스캔 제외 항목을 조정할 수 있습니다. DMG의 [Install Guide](../src-tauri/dmg/install-guide.html)는 오프라인에서 읽을 수 있습니다.

<details>
<summary>다크 모드의 설정 화면 보기</summary>

![언어, 화면 모드, 대비 증가 및 동작 줄이기 옵션이 표시된 다크 모드 설정 화면입니다.](assets/settings.en.png)

</details>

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

Xcode Command Line Tools, Rust 안정 버전, Node.js 24(CI와 동일한 버전) 및 [`package.json`](../package.json)에서 지정한 버전의 [pnpm](https://pnpm.io/installation)을 설치합니다. [Tauri](https://v2.tauri.app/start/prerequisites/) 사전 요구 사항을 참조하세요.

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

## 커뮤니티

[피드백 양식](https://github.com/volunteer1024/NodeModulesCleaner/issues/new/choose)에 버그, 기능 제안, 번역 오류 또는 손쉬운 사용 관련 문제를 편한 언어로 작성해 주세요. [보안 취약점은 비공개로 신고해 주세요](https://github.com/volunteer1024/NodeModulesCleaner/security/advisories/new).

[변경 이력](CHANGELOG.en.md) · [코드 및 번역 기여](CONTRIBUTING.en.md) · [보안 정책](SECURITY.en.md) · [테스트 및 빌드](https://github.com/volunteer1024/NodeModulesCleaner/actions) · [MIT 라이선스](../LICENSE)
