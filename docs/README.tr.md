# NodeModulesCleaner

[简体中文](../README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · **Türkçe** · [العربية](README.ar.md) · [हिन्दी](README.hi.md) · [Bahasa Indonesia](README.id.md) · [Tiếng Việt](README.vi.md)

NodeModulesCleaner, Mac’inizdeki `node_modules` klasörlerini bulur ve her projenin ne kadar yer kapladığını gösterir. Hangi bağımlılık klasörlerinin silineceğini siz seçersiniz.

**[En yeni geliştirme sürümünü indir (Apple çip, DMG)](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg)** · [Kararlı sürüm](https://github.com/volunteer1024/NodeModulesCleaner/releases/latest) · [Demoyu izle (GIF)](assets/demo.en.gif)

v0.3.0 sürümünde yükleyici ve uygulama hâlâ **NodeClean** adını taşıyor. Arayüz Basitleştirilmiş Çince. Ekran görüntüleri ve demo, **NodeModulesCleaner** uygulamasının 18 dili destekleyen geliştirme sürümündeki örnek projeleri gösteriyor.

![Tarama sonuçlarında altı projenin bağımlılık klasörlerinin yolları ve boyutları görünüyor. İki klasör seçili.](assets/scan.en.png)

Demoda `~/Projects` klasörünü tarayıp en az 30 gündür değişmeyen iki klasörü seçiyoruz. Onay penceresinde varsayılan seçenek “Çöp Sepeti’ne taşı”. Son adımda “Vazgeç” düğmesine basıyoruz ve tüm dosyalar yerinde kalıyor.

## Kurulum

Apple çipli ve macOS 12.3 veya daha yeni bir sürümü çalıştıran bir Mac gerekir.

`main` dalında testler ve paketleme başarıyla tamamlandığında [geliştirme sürümünün DMG dosyası](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg) otomatik olarak güncellenir. Dosyayı GitHub’da oturum açmadan indirebilirsiniz.

[SHA-256 sağlama toplamı dosyası](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg.sha256) · [Ön sürüm ayrıntıları](https://github.com/volunteer1024/NodeModulesCleaner/releases/tag/continuous)

1. Adı `_aarch64.dmg` ile biten dosyayı açın.
2. Soldaki **NodeModulesCleaner** simgesini sağdaki **Applications** (Uygulamalar) klasörüne sürükleyin. Klavyeyle yüklemek için NodeModulesCleaner uygulamasını seçin. Kopyalamak için `Command+C`, Uygulamalar’ı açmak için `Shift+Command+A` ve yapıştırmak için `Command+V` tuşlarına basın.
3. Kopyalama bitince NodeModulesCleaner uygulamasını Uygulamalar klasöründen açın.

Uygulama ad hoc imzalıdır ve Apple tarafından noter onayından geçirilmemiştir. İlk açılışta Gatekeeper bir uyarı gösterebilir. [Apple’ın uygulamaları güvenle açma kılavuzu](https://support.apple.com/tr-tr/102445)

## Kullanım

1. Proje klasörlerini seçip taramayı başlatın veya Finder’dan bir ya da daha fazla klasör sürükleyin. Ana klasörünüzü de tarayabilirsiniz.
2. Proje adına veya yola göre arayın. Boyuta, değiştirme tarihine veya yola göre sıralayın. Her klasörü Finder’da gösterebilirsiniz.
3. Klasörleri seçin ve onay penceresinde yollarını denetleyin. Klasörler varsayılan olarak Çöp Sepeti’ne taşınır. Yer açmak için Çöp Sepeti’ni boşaltana kadar klasörleri geri alabilirsiniz. **Kalıcı silme işlemi geri alınamaz.**

## Dil ve erişilebilirlik

Bu depodan derlenen uygulama 18 dili destekler. Sistemin dil tercihlerini izler ve eşleşme yoksa İngilizce kullanır. Ayarlar’da dili değiştirebilir, açık veya koyu görünümü seçebilir, kontrastı artırabilir, hareketi azaltabilir ve tarama dışında tutulacak öğeleri ayarlayabilirsiniz. DMG içindeki [Install Guide](../src-tauri/dmg/install-guide.html) dosyasını çevrimdışı okuyabilirsiniz.

<details>
<summary>Koyu modda ayarları göster</summary>

![Koyu moddaki ayarlarda dil, görünüm, kontrastı artırma ve hareketi azaltma seçenekleri yer alıyor.](assets/settings.en.png)

</details>

Tab ile sonuçlara odaklanın. Yukarı ve aşağı oklarla gezinin, Home ve End ile ilk ve son satıra gidin. Boşluk tuşu seçimi değiştirir, Return klasörü Finder’da gösterir.

`⌘` Command · `⇧` Shift · `⌫` Delete

| Kestirme | İşlem |
| --- | --- |
| `⌘ ,` | Ayarlar’ı aç |
| `⌘ 1` | Tarama ekranına dön |
| `⌘ O` | Klasör seç |
| `⌘ L` | Yol alanına odaklan |
| `⌘ F` | Sonuçlarda ara |
| `⌘ R` | Geçerli hedefleri tara |
| `⇧ ⌘ R` | Ana klasörü tara |
| `⌘ A` | Filtrelenen tüm sonuçları seç |
| `⌘ ⌫` | Silme onayı penceresini aç |
| `Esc` | Taramayı durdur veya iletişim kutusunu kapat |

## Yerel geliştirme

Xcode Command Line Tools’u, Rust’ın kararlı sürümünü, Node.js 24’ü (CI ile aynı sürüm) ve [`package.json`](../package.json) içinde belirtilen [pnpm](https://pnpm.io/installation) sürümünü yükleyin. [Tauri](https://v2.tauri.app/start/prerequisites/) ön koşullarını inceleyin.

```sh
pnpm install --frozen-lockfile
pnpm tauri dev
```

Çevirileri denetleyin, arayüzü derleyin ve Rust testlerini çalıştırın.

```sh
pnpm check:i18n
pnpm build
cargo test --locked --manifest-path src-tauri/Cargo.toml
```

Uygulamayı ve DMG dosyasını Apple çipli bir Mac’te oluşturun. Çıktı klasörleri sırasıyla `src-tauri/target/release/bundle/macos/` ve `src-tauri/target/release/bundle/dmg/` olacaktır.

```sh
pnpm tauri build --bundles app
python3 -m venv .venv-dmg
.venv-dmg/bin/pip install -r src-tauri/dmg/requirements.txt
.venv-dmg/bin/python src-tauri/dmg/build.py
```

## Topluluk

[Geri bildirim formlarını](https://github.com/volunteer1024/NodeModulesCleaner/issues/new/choose) tercih ettiğiniz dilde doldurarak hata bildirebilir, özellik önerebilir, çevirileri düzeltebilir veya erişilebilirlik sorunlarını iletebilirsiniz. Lütfen [güvenlik açıklarını gizli olarak bildirin](https://github.com/volunteer1024/NodeModulesCleaner/security/advisories/new).

[Değişiklik geçmişi](CHANGELOG.en.md) · [Kod veya çeviri katkısı](CONTRIBUTING.en.md) · [Güvenlik politikası](SECURITY.en.md) · [Testler ve derlemeler](https://github.com/volunteer1024/NodeModulesCleaner/actions) · [MIT Lisansı](../LICENSE)
