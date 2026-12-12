# NodeModulesCleaner

[简体中文](../README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md) · **हिन्दी** · [Bahasa Indonesia](README.id.md) · [Tiếng Việt](README.vi.md)

NodeModulesCleaner आपके Mac पर `node_modules` फ़ोल्डर ढूँढता है और दिखाता है कि हर प्रोजेक्ट कितनी जगह लेता है। आप चुन सकते हैं कि किन डिपेंडेंसी फ़ोल्डर को हटाना है।

**[नवीनतम डेवलपमेंट बिल्ड डाउनलोड करें (Apple सिलिकॉन, DMG)](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg)** · [स्थिर संस्करण](https://github.com/volunteer1024/NodeModulesCleaner/releases/latest) · [डेमो देखें (GIF)](assets/demo.en.gif)

v0.3.0 में इंस्टॉलर और ऐप का नाम अब भी **NodeClean** है और इंटरफ़ेस सरलीकृत चीनी में है। स्क्रीनशॉट और डेमो में **NodeModulesCleaner** के विकासाधीन संस्करण में नमूना प्रोजेक्ट दिखाए गए हैं। यह संस्करण 18 भाषाओं में उपलब्ध है।

![स्कैन के नतीजों में छह प्रोजेक्ट के डिपेंडेंसी फ़ोल्डर के पथ और आकार दिखते हैं। दो फ़ोल्डर चुने गए हैं।](assets/scan.en.png)

डेमो में हम `~/Projects` को स्कैन करके दो ऐसे फ़ोल्डर चुनते हैं जिनमें कम से कम 30 दिनों से कोई बदलाव नहीं हुआ है। पुष्टि विंडो में “ट्रैश में डालें” विकल्प पहले से चुना होता है। अंत में हम “रद्द करें” चुनते हैं ताकि सभी फ़ाइलें अपनी जगह रहें।

## इंस्टॉलेशन

इसके लिए Apple सिलिकॉन वाला Mac चाहिए, जिस पर macOS 12.3 या बाद का संस्करण चल रहा हो।

`main` ब्रांच पर हर बार जाँच और पैकेजिंग सफल होने के बाद [डेवलपमेंट बिल्ड की DMG फ़ाइल](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg) अपने आप अपडेट हो जाती है। आप इसे GitHub में साइन इन किए बिना डाउनलोड कर सकते हैं।

[SHA-256 चेकसम फ़ाइल](https://github.com/volunteer1024/NodeModulesCleaner/releases/download/continuous/NodeModulesCleaner_aarch64.dmg.sha256) · [प्री-रिलीज़ की जानकारी](https://github.com/volunteer1024/NodeModulesCleaner/releases/tag/continuous)

1. वह फ़ाइल खोलें जिसके नाम के अंत में `_aarch64.dmg` है।
2. बाईं ओर मौजूद **NodeModulesCleaner** को खींचकर दाईं ओर के **Applications** (ऐप्लिकेशन) फ़ोल्डर में छोड़ें। कीबोर्ड से इंस्टॉल करने के लिए NodeModulesCleaner चुनें। कॉपी करने के लिए `Command+C`, ऐप्लिकेशन फ़ोल्डर खोलने के लिए `Shift+Command+A` और पेस्ट करने के लिए `Command+V` दबाएँ।
3. कॉपी पूरी होने पर ऐप्लिकेशन फ़ोल्डर से NodeModulesCleaner खोलें।

ऐप पर ad hoc हस्ताक्षर हैं। Apple ने इसे नोटराइज़ नहीं किया है। पहली बार खोलने पर Gatekeeper चेतावनी दिखा सकता है। [ऐप सुरक्षित ढंग से खोलने के लिए Apple की गाइड](https://support.apple.com/en-us/102445)

## इस्तेमाल का तरीका

1. प्रोजेक्ट फ़ोल्डर चुनकर स्कैन शुरू करें या Finder से एक या ज़्यादा फ़ोल्डर खींचकर लाएँ। आप अपना होम फ़ोल्डर भी स्कैन कर सकते हैं।
2. प्रोजेक्ट के नाम या पाथ से खोजें। नतीजों को आकार, बदलाव की तारीख़ या पाथ के अनुसार क्रम में लगाएँ। किसी भी फ़ोल्डर को Finder में देख सकते हैं।
3. फ़ोल्डर चुनें और पुष्टि विंडो में उनके पाथ जाँचें। डिफ़ॉल्ट रूप से फ़ोल्डर ट्रैश में जाते हैं। जगह खाली करने के लिए ट्रैश खाली करने से पहले तक आप उन्हें वापस ला सकते हैं। **स्थायी रूप से हटाने के बाद फ़ोल्डर वापस नहीं लाए जा सकते।**

## भाषा और ऐक्सेसिबिलिटी

इस रिपॉज़िटरी से बनाया गया ऐप 18 भाषाओं में उपलब्ध है। यह सिस्टम की पसंदीदा भाषा इस्तेमाल करता है और कोई भाषा मेल न खाने पर अंग्रेज़ी दिखाता है। सेटिंग्ज़ में आप भाषा बदल सकते हैं, लाइट या डार्क मोड चुन सकते हैं, कंट्रास्ट बढ़ा सकते हैं, गति कम कर सकते हैं और तय कर सकते हैं कि स्कैन में क्या छोड़ना है। DMG में मौजूद [Install Guide](../src-tauri/dmg/install-guide.html) को ऑफ़लाइन पढ़ सकते हैं।

<details>
<summary>डार्क मोड में सेटिंग्ज़ देखें</summary>

![डार्क मोड में सेटिंग्ज़, जहाँ भाषा और रूप चुनने, कंट्रास्ट बढ़ाने और गति कम करने के विकल्प हैं।](assets/settings.en.png)

</details>

नतीजों पर फ़ोकस करने के लिए Tab दबाएँ। ऊपर और नीचे के तीरों से आगे-पीछे जाएँ। पहली या आखिरी पंक्ति पर जाने के लिए Home या End, चयन बदलने के लिए स्पेस बार और फ़ोल्डर को Finder में देखने के लिए Return दबाएँ।

`⌘` Command · `⇧` Shift · `⌫` Delete

| शॉर्टकट | काम |
| --- | --- |
| `⌘ ,` | सेटिंग्ज़ खोलें |
| `⌘ 1` | स्कैन स्क्रीन पर लौटें |
| `⌘ O` | फ़ोल्डर चुनें |
| `⌘ L` | पाथ फ़ील्ड पर फ़ोकस करें |
| `⌘ F` | नतीजों में खोजें |
| `⌘ R` | मौजूदा लक्ष्य स्कैन करें |
| `⇧ ⌘ R` | होम फ़ोल्डर स्कैन करें |
| `⌘ A` | फ़िल्टर किए गए सभी नतीजे चुनें |
| `⌘ ⌫` | हटाने की पुष्टि विंडो खोलें |
| `Esc` | स्कैन रोकें या संवाद बॉक्स बंद करें |

## स्थानीय डेवलपमेंट

Xcode Command Line Tools, Rust का स्थिर संस्करण, Node.js 24 (CI में इस्तेमाल किया गया संस्करण) और [`package.json`](../package.json) में दिया गया [pnpm](https://pnpm.io/installation) का संस्करण इंस्टॉल करें। [Tauri](https://v2.tauri.app/start/prerequisites/) की ज़रूरतें देखें।

```sh
pnpm install --frozen-lockfile
pnpm tauri dev
```

अनुवाद जाँचें, फ़्रंटएंड बिल्ड करें और Rust के टेस्ट चलाएँ।

```sh
pnpm check:i18n
pnpm build
cargo test --locked --manifest-path src-tauri/Cargo.toml
```

Apple सिलिकॉन वाले Mac पर ऐप बिल्ड करें और DMG बनाएँ। ऐप `src-tauri/target/release/bundle/macos/` में और DMG `src-tauri/target/release/bundle/dmg/` में मिलेगा।

```sh
pnpm tauri build --bundles app
python3 -m venv .venv-dmg
.venv-dmg/bin/pip install -r src-tauri/dmg/requirements.txt
.venv-dmg/bin/python src-tauri/dmg/build.py
```

## समुदाय

बग की रिपोर्ट करने, किसी सुविधा का सुझाव देने, अनुवाद सुधारने या ऐक्सेसिबिलिटी से जुड़ी समस्या बताने के लिए [फ़ीडबैक फ़ॉर्म](https://github.com/volunteer1024/NodeModulesCleaner/issues/new/choose) अपनी पसंद की भाषा में भरें। कृपया [सुरक्षा खामियों की रिपोर्ट निजी तौर पर करें](https://github.com/volunteer1024/NodeModulesCleaner/security/advisories/new)।

[बदलावों का इतिहास](CHANGELOG.en.md) · [कोड या अनुवाद में योगदान दें](CONTRIBUTING.en.md) · [सुरक्षा नीति](SECURITY.en.md) · [टेस्ट और बिल्ड](https://github.com/volunteer1024/NodeModulesCleaner/actions) · [MIT लाइसेंस](../LICENSE)
