# NodeModulesCleaner

[简体中文](../README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md) · [Bahasa Indonesia](README.id.md) · **Tiếng Việt**

NodeModulesCleaner tìm các thư mục `node_modules` trên máy Mac và hiển thị dung lượng từng dự án sử dụng. Bạn chọn những thư mục chứa gói phụ thuộc cần xóa.

**[Tải bản phát triển mới nhất (chip Apple, DMG)](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg)** · [Bản ổn định](https://github.com/volunteer1024/NodeModulesCleaner/releases/latest) · [Xem bản minh họa (GIF)](assets/demo.en.gif)

Ở phiên bản v0.3.0, bộ cài và ứng dụng vẫn mang tên **NodeClean**. Giao diện dùng tiếng Trung giản thể. Ảnh chụp màn hình và bản minh họa sử dụng các dự án mẫu trong phiên bản đang phát triển của **NodeModulesCleaner**, có hỗ trợ 18 ngôn ngữ.

![Kết quả quét hiển thị đường dẫn và kích thước thư mục phụ thuộc của sáu dự án. Hai thư mục đã được chọn.](assets/scan.en.png)

Trong bản minh họa, chúng tôi quét `~/Projects` và chọn hai thư mục không thay đổi trong ít nhất 30 ngày. Hộp thoại xác nhận mặc định chọn **Chuyển vào Thùng rác**. Cuối cùng, chúng tôi chọn **Hủy** để giữ nguyên tất cả các tệp.

## Cài đặt

Cần có máy Mac dùng chip Apple chạy macOS 12.3 trở lên.

[Tệp DMG của bản phát triển](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg) tự động cập nhật sau mỗi lần kiểm thử và đóng gói thành công trên nhánh `main`. Bạn có thể tải tệp mà không cần đăng nhập vào GitHub.

[Tệp chứa mã kiểm tra SHA-256](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg.sha256) · [Chi tiết bản thử nghiệm](https://github.com/volunteer1024/NodeModulesCleaner/releases/tag/continuous)

1. Mở tệp có tên kết thúc bằng `_aarch64.dmg`.
2. Kéo **NodeModulesCleaner** ở bên trái vào **Applications** (Ứng dụng) ở bên phải. Nếu dùng bàn phím, hãy chọn NodeModulesCleaner, nhấn `Command+C` để sao chép, `Shift+Command+A` để mở Ứng dụng, rồi nhấn `Command+V` để dán.
3. Sau khi sao chép xong, hãy mở NodeModulesCleaner từ thư mục Ứng dụng.

Ứng dụng dùng chữ ký ad hoc và chưa được Apple công chứng. Gatekeeper có thể hiển thị cảnh báo khi bạn mở ứng dụng lần đầu. [Hướng dẫn mở ứng dụng an toàn của Apple](https://support.apple.com/vi-vn/102445)

## Cách sử dụng

1. Chọn các thư mục dự án và bắt đầu quét hoặc kéo một hay nhiều thư mục từ Finder. Bạn cũng có thể quét thư mục chính.
2. Tìm theo tên dự án hoặc đường dẫn. Sắp xếp theo kích thước, ngày sửa đổi hoặc đường dẫn. Bạn có thể xem từng thư mục trong Finder.
3. Chọn thư mục và kiểm tra đường dẫn trong hộp thoại xác nhận. Theo mặc định, các thư mục được chuyển vào Thùng rác. Bạn có thể khôi phục chúng trước khi dọn sạch Thùng rác để giải phóng dung lượng. **Không thể hoàn tác thao tác xóa vĩnh viễn.**

## Ngôn ngữ và trợ năng

Ứng dụng được biên dịch từ kho mã này hỗ trợ 18 ngôn ngữ. Ứng dụng dùng ngôn ngữ ưu tiên của hệ thống và chuyển sang tiếng Anh nếu không có ngôn ngữ phù hợp. Trong phần Cài đặt, bạn có thể đổi ngôn ngữ, chọn giao diện sáng hoặc tối, tăng độ tương phản, giảm chuyển động và điều chỉnh các mục loại trừ khi quét. Bạn có thể đọc tệp [Install Guide](../src-tauri/dmg/install-guide.html) trong DMG khi ngoại tuyến.

<details>
<summary>Xem phần cài đặt ở chế độ tối</summary>

![Màn hình cài đặt ở chế độ tối với các tùy chọn ngôn ngữ, giao diện, tăng độ tương phản và giảm chuyển động.](assets/settings.en.png)

</details>

Nhấn Tab để chuyển tiêu điểm đến danh sách kết quả. Dùng phím mũi tên lên và xuống để di chuyển, Home và End để đến dòng đầu và cuối, phím cách để thay đổi lựa chọn và Return để hiển thị thư mục trong Finder.

`⌘` Command · `⇧` Shift · `⌫` Delete

| Phím tắt | Thao tác |
| --- | --- |
| `⌘ ,` | Mở phần Cài đặt |
| `⌘ 1` | Quay lại màn hình quét |
| `⌘ O` | Chọn thư mục |
| `⌘ L` | Chuyển tiêu điểm đến ô đường dẫn |
| `⌘ F` | Tìm trong kết quả |
| `⌘ R` | Quét các mục tiêu hiện tại |
| `⇧ ⌘ R` | Quét thư mục chính |
| `⌘ A` | Chọn tất cả kết quả đã lọc |
| `⌘ ⌫` | Mở hộp thoại xác nhận xóa |
| `Esc` | Dừng quét hoặc đóng hộp thoại |

## Phát triển cục bộ

Cài đặt Xcode Command Line Tools, Rust bản ổn định, Node.js 24 (như trong CI) và phiên bản [pnpm](https://pnpm.io/installation) ghi trong [`package.json`](../package.json). Xem yêu cầu của [Tauri](https://v2.tauri.app/start/prerequisites/).

```sh
pnpm install --frozen-lockfile
pnpm tauri dev
```

Kiểm tra bản dịch, biên dịch giao diện và chạy các kiểm thử Rust.

```sh
pnpm check:i18n
pnpm build
cargo test --locked --manifest-path src-tauri/Cargo.toml
```

Biên dịch ứng dụng và tạo DMG trên máy Mac dùng chip Apple. Kết quả được lưu lần lượt trong `src-tauri/target/release/bundle/macos/` và `src-tauri/target/release/bundle/dmg/`.

```sh
pnpm tauri build --bundles app
python3 -m venv .venv-dmg
.venv-dmg/bin/pip install -r src-tauri/dmg/requirements.txt
.venv-dmg/bin/python src-tauri/dmg/build.py
```

## Cộng đồng

Bạn có thể điền [biểu mẫu phản hồi](https://github.com/volunteer1024/NodeModulesCleaner/issues/new/choose) bằng ngôn ngữ mình quen thuộc để báo lỗi, đề xuất tính năng, sửa bản dịch hoặc phản ánh vấn đề về trợ năng. Vui lòng [báo cáo riêng các lỗ hổng bảo mật](https://github.com/volunteer1024/NodeModulesCleaner/security/advisories/new).

[Lịch sử thay đổi](CHANGELOG.en.md) · [Đóng góp mã hoặc bản dịch](CONTRIBUTING.en.md) · [Chính sách bảo mật](SECURITY.en.md) · [Kiểm thử và bản dựng](https://github.com/volunteer1024/NodeModulesCleaner/actions) · [Giấy phép MIT](../LICENSE)
