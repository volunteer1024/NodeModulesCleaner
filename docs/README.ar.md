# NodeModulesCleaner

[简体中文](../README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Türkçe](README.tr.md) · **العربية** · [हिन्दी](README.hi.md) · [Bahasa Indonesia](README.id.md) · [Tiếng Việt](README.vi.md)

<div dir="rtl" lang="ar">

يعثر NodeModulesCleaner على مجلدات `node_modules` في جهاز Mac ويعرض المساحة التي يشغلها كل مشروع. يمكنك اختيار مجلدات التبعيات التي تريد حذفها.

**[تنزيل أحدث نسخة تطوير (DMG لشريحة Apple)](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg)** · [الإصدار المستقر](https://github.com/volunteer1024/NodeModulesCleaner/releases/latest) · [مشاهدة العرض التوضيحي (GIF)](assets/demo.en.gif)

ما زال ملف التثبيت والتطبيق في الإصدار v0.3.0 يحملان اسم **NodeClean**، والواجهة بالصينية المبسّطة. تعرض اللقطات والعرض التوضيحي مشاريع تجريبية في نسخة التطوير من **NodeModulesCleaner** التي تدعم 18 لغة.

![تُظهر نتائج الفحص مسارات مجلدات التبعيات وأحجامها لستة مشاريع، مع تحديد مجلدين.](assets/scan.en.png)

في العرض التوضيحي نفحص مجلد <bdi dir="ltr">`~/Projects`</bdi> ونحدّد مجلدين لم يتغيّرا منذ 30 يومًا على الأقل. الخيار الافتراضي في نافذة التأكيد هو «نقل إلى سلة المهملات». نختار «إلغاء» في النهاية، فتبقى جميع الملفات في مكانها.

## التثبيت

يلزم جهاز Mac مزوّد بشريحة Apple ويعمل بنظام macOS 12.3 أو أحدث.

يُحدَّث [ملف DMG لنسخة التطوير](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg) تلقائيًا كلما نجحت الاختبارات وعملية إنشاء الحزمة في الفرع `main`. يمكنك تنزيله دون تسجيل الدخول إلى GitHub.

[ملف التحقق من سلامة التنزيل باستخدام SHA-256](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg.sha256) · [تفاصيل الإصدار التجريبي](https://github.com/volunteer1024/NodeModulesCleaner/releases/tag/continuous)

1. افتح الملف الذي ينتهي اسمه بـ `_aarch64.dmg`.
2. اسحب **NodeModulesCleaner** من اليسار إلى مجلد **Applications** (التطبيقات) على اليمين. لاستخدام لوحة المفاتيح، حدّد NodeModulesCleaner واضغط على `Command+C` لنسخه، ثم `Shift+Command+A` لفتح مجلد التطبيقات، ثم `Command+V` للصقه.
3. بعد اكتمال النسخ، افتح NodeModulesCleaner من مجلد التطبيقات.

يحمل التطبيق توقيعًا محليًا من نوع ad hoc ولم يحصل على توثيق Apple. قد يعرض Gatekeeper تحذيرًا عند فتح التطبيق لأول مرة. [دليل Apple لفتح التطبيقات بأمان](https://support.apple.com/ar-sa/102445)

## طريقة الاستخدام

1. اختر مجلدات المشاريع وابدأ الفحص، أو اسحب مجلدًا واحدًا أو عدة مجلدات من Finder. يمكنك أيضًا فحص مجلدك الرئيسي.
2. ابحث باسم المشروع أو مساره ورتّب النتائج حسب الحجم أو تاريخ التعديل أو المسار. يمكنك إظهار أي مجلد في Finder.
3. حدّد المجلدات وراجع مساراتها في نافذة التأكيد. تنتقل المجلدات إلى سلة المهملات تلقائيًا. يمكنك استعادتها حتى تُفرغ السلة لتحرير المساحة. **لا يمكن التراجع عن الحذف النهائي.**

## اللغة وتسهيلات الاستخدام

يدعم التطبيق المبني من هذا المستودع 18 لغة. يتبع تفضيلات النظام ويستخدم الإنجليزية إذا لم يجد لغة مطابقة. من الإعدادات يمكنك تغيير اللغة واختيار المظهر الفاتح أو الداكن وزيادة التباين وتقليل الحركة وتحديد ما يُستثنى من الفحص. يتضمن ملف DMG دليل التثبيت [Install Guide](../src-tauri/dmg/install-guide.html) الذي يمكنك قراءته دون اتصال.

<details>
<summary>عرض الإعدادات في النمط الداكن</summary>

![الإعدادات في النمط الداكن مع خيارات اللغة والمظهر وزيادة التباين وتقليل الحركة.](assets/settings.en.png)

</details>

اضغط على Tab لنقل التركيز إلى قائمة النتائج. تنقّل بالسهمين لأعلى ولأسفل، وانتقل إلى أول صف أو آخر صف بمفتاحي Home وEnd. اضغط على مفتاح المسافة لتبديل التحديد أو Return لإظهار المجلد في Finder.

<div dir="ltr">

`⌘` Command · `⇧` Shift · `⌫` Delete

</div>

| الاختصار | الإجراء |
| --- | --- |
| `⌘ ,` | فتح الإعدادات |
| `⌘ 1` | العودة إلى شاشة الفحص |
| `⌘ O` | اختيار المجلدات |
| `⌘ L` | نقل التركيز إلى حقل المسار |
| `⌘ F` | البحث في النتائج |
| `⌘ R` | فحص المجلدات المحددة |
| `⇧ ⌘ R` | فحص المجلد الرئيسي |
| `⌘ A` | تحديد كل النتائج بعد التصفية |
| `⌘ ⌫` | فتح نافذة تأكيد الحذف |
| `Esc` | إيقاف الفحص أو إغلاق مربع الحوار |

## التطوير المحلي

ثبّت Xcode Command Line Tools والإصدار المستقر من Rust وإصدار Node.js 24 (كما في بيئة التكامل المستمر) وإصدار [pnpm](https://pnpm.io/installation) المحدد في [`package.json`](../package.json). راجع متطلبات [Tauri](https://v2.tauri.app/start/prerequisites/).

<div dir="ltr">

```sh
pnpm install --frozen-lockfile
pnpm tauri dev
```

</div>

تحقق من الترجمات وابنِ الواجهة وشغّل اختبارات Rust.

<div dir="ltr">

```sh
pnpm check:i18n
pnpm build
cargo test --locked --manifest-path src-tauri/Cargo.toml
```

</div>

ابنِ التطبيق وأنشئ ملف DMG على جهاز Mac مزوّد بشريحة Apple. يُحفظ التطبيق في `src-tauri/target/release/bundle/macos/` وملف DMG في `src-tauri/target/release/bundle/dmg/`.

<div dir="ltr">

```sh
pnpm tauri build --bundles app
python3 -m venv .venv-dmg
.venv-dmg/bin/pip install -r src-tauri/dmg/requirements.txt
.venv-dmg/bin/python src-tauri/dmg/build.py
```

</div>

## المجتمع

يمكنك تعبئة [نماذج الملاحظات](https://github.com/volunteer1024/NodeModulesCleaner/issues/new/choose) بلغتك المفضلة للإبلاغ عن خطأ أو اقتراح ميزة أو تصحيح ترجمة أو الإبلاغ عن مشكلة في تسهيلات الاستخدام. يُرجى [الإبلاغ عن الثغرات الأمنية بشكل خاص](https://github.com/volunteer1024/NodeModulesCleaner/security/advisories/new).

[سجل التغييرات](CHANGELOG.en.md) · [المساهمة في البرمجة أو الترجمة](CONTRIBUTING.en.md) · [سياسة الأمان](SECURITY.en.md) · [الاختبارات والبناء](https://github.com/volunteer1024/NodeModulesCleaner/actions) · [ترخيص MIT](../LICENSE)

</div>
