# NodeModulesCleaner

[简体中文](../README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md) · **Bahasa Indonesia** · [Tiếng Việt](README.vi.md)

NodeModulesCleaner menemukan folder `node_modules` di Mac dan menampilkan ruang yang digunakan setiap proyek. Anda memilih sendiri folder dependensi yang akan dihapus.

**[Unduh DMG pengembangan terbaru (Apple silicon)](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg)** · [Versi stabil](https://github.com/volunteer1024/NodeModulesCleaner/releases/latest) · [Lihat demo (GIF)](assets/demo.en.gif)

Penginstal dan aplikasi v0.3.0 masih bernama **NodeClean**. Antarmukanya menggunakan bahasa Tionghoa Sederhana. Tangkapan layar dan demo menampilkan proyek contoh di versi pengembangan **NodeModulesCleaner** yang mendukung 18 bahasa.

![Hasil pemindaian menampilkan jalur dan ukuran folder dependensi dari enam proyek. Dua folder dipilih.](assets/scan.en.png)

Dalam demo, kami memindai `~/Projects` dan memilih dua folder yang tidak berubah selama setidaknya 30 hari. Opsi bawaan dalam dialog konfirmasi adalah **Pindahkan ke Tong Sampah**. Kami memilih **Batalkan** agar semua file tetap di tempatnya.

## Instalasi

Memerlukan Mac dengan Apple silicon yang menjalankan macOS 12.3 atau lebih baru.

[DMG versi pengembangan](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg) diperbarui secara otomatis setiap kali pengujian dan pengemasan di cabang `main` berhasil. Anda dapat mengunduhnya tanpa masuk ke GitHub.

[File checksum SHA-256](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg.sha256) · [Detail prarilis](https://github.com/volunteer1024/NodeModulesCleaner/releases/tag/continuous)

1. Buka file yang namanya diakhiri dengan `_aarch64.dmg`.
2. Seret **NodeModulesCleaner** di sebelah kiri ke **Applications** (Aplikasi) di sebelah kanan. Untuk menggunakan papan ketik, pilih NodeModulesCleaner, tekan `Command+C` untuk menyalin, `Shift+Command+A` untuk membuka Aplikasi, lalu `Command+V` untuk menempelkan.
3. Setelah penyalinan selesai, buka NodeModulesCleaner dari Aplikasi.

App ini menggunakan tanda tangan ad hoc dan belum dinotarisasi oleh Apple. Gatekeeper mungkin menampilkan peringatan saat Anda pertama kali membukanya. [Panduan Apple untuk membuka app dengan aman](https://support.apple.com/id-id/102445)

## Cara menggunakan

1. Pilih folder proyek dan mulai pemindaian, atau seret satu atau beberapa folder dari Finder. Anda juga dapat memindai folder utama.
2. Cari berdasarkan nama proyek atau jalur, lalu urutkan berdasarkan ukuran, tanggal modifikasi, atau jalur. Anda dapat menampilkan setiap folder di Finder.
3. Pilih folder dan periksa jalurnya di dialog konfirmasi. Secara default, folder dipindahkan ke Tong Sampah. Anda dapat memulihkannya sebelum mengosongkan Tong Sampah untuk membebaskan ruang penyimpanan. **Penghapusan permanen tidak dapat dibatalkan.**

## Bahasa dan aksesibilitas

App yang dibuat dari repositori ini mendukung 18 bahasa. App mengikuti preferensi sistem dan menggunakan bahasa Inggris jika tidak ada bahasa yang cocok. Di Pengaturan, Anda dapat mengubah bahasa, memilih tampilan terang atau gelap, meningkatkan kontras, mengurangi gerakan, dan mengatur pengecualian pemindaian. File [Install Guide](../src-tauri/dmg/install-guide.html) di DMG dapat dibaca secara luring.

<details>
<summary>Lihat pengaturan dalam mode gelap</summary>

![Pengaturan dalam mode gelap dengan pilihan bahasa, tampilan, peningkatan kontras, dan pengurangan gerakan.](assets/settings.en.png)

</details>

Tekan Tab untuk memindahkan fokus ke hasil. Gunakan panah atas dan bawah untuk berpindah, Home dan End untuk menuju baris pertama dan terakhir, Spasi untuk mengubah pilihan, dan Return untuk menampilkan folder di Finder.

`⌘` Command · `⇧` Shift · `⌫` Delete

| Pintasan | Tindakan |
| --- | --- |
| `⌘ ,` | Buka Pengaturan |
| `⌘ 1` | Kembali ke layar pemindaian |
| `⌘ O` | Pilih folder |
| `⌘ L` | Fokus ke kolom jalur |
| `⌘ F` | Cari dalam hasil |
| `⌘ R` | Pindai target saat ini |
| `⇧ ⌘ R` | Pindai folder utama |
| `⌘ A` | Pilih semua hasil yang difilter |
| `⌘ ⌫` | Buka dialog konfirmasi penghapusan |
| `Esc` | Hentikan pemindaian atau tutup dialog |

## Pengembangan lokal

Instal Xcode Command Line Tools, Rust versi stabil, Node.js 24 (seperti di CI), dan versi [pnpm](https://pnpm.io/installation) yang ditentukan di [`package.json`](../package.json). Lihat prasyarat [Tauri](https://v2.tauri.app/start/prerequisites/).

```sh
pnpm install --frozen-lockfile
pnpm tauri dev
```

Periksa terjemahan, kompilasi antarmuka, lalu jalankan pengujian Rust.

```sh
pnpm check:i18n
pnpm build
cargo test --locked --manifest-path src-tauri/Cargo.toml
```

Buat app dan paket DMG di Mac dengan Apple silicon. Hasilnya masing-masing disimpan di `src-tauri/target/release/bundle/macos/` dan `src-tauri/target/release/bundle/dmg/`.

```sh
pnpm tauri build --bundles app
python3 -m venv .venv-dmg
.venv-dmg/bin/pip install -r src-tauri/dmg/requirements.txt
.venv-dmg/bin/python src-tauri/dmg/build.py
```

## Komunitas

Isi [formulir masukan](https://github.com/volunteer1024/NodeModulesCleaner/issues/new/choose) dalam bahasa yang Anda sukai untuk melaporkan bug, mengusulkan fitur, memperbaiki terjemahan, atau melaporkan masalah aksesibilitas. Harap [laporkan kerentanan keamanan secara privat](https://github.com/volunteer1024/NodeModulesCleaner/security/advisories/new).

[Riwayat perubahan](CHANGELOG.en.md) · [Kontribusi kode atau terjemahan](CONTRIBUTING.en.md) · [Kebijakan keamanan](SECURITY.en.md) · [Pengujian dan build](https://github.com/volunteer1024/NodeModulesCleaner/actions) · [Lisensi MIT](../LICENSE)
