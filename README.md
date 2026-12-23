# turkce-slug

Türkçe metinler için doğru slug üretimi, Türkçe büyük/küçük harf dönüşümleri ve metin yardımcıları.
Sıfır runtime bağımlılığı · ESM + CommonJS · TypeScript tipleri dahil · CLI dahil.

Turkish-aware slug generation, Turkish casing utilities, and text transformation helpers.
Zero runtime dependencies · ESM + CommonJS · TypeScript types included · CLI included.

<a href="https://github.com/OfficalBlueHair/turkce-slug/actions/workflows/ci.yml"><img src="https://github.com/OfficalBlueHair/turkce-slug/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
<a href="https://www.npmjs.com/package/turkce-slug"><img src="https://img.shields.io/npm/v/turkce-slug.svg" alt="npm version"></a>
<a href="reports/corpus-report.json"><img src="https://img.shields.io/badge/corpus-616.760%20words%2C%200%20errors-success" alt="corpus"></a>
<a href="LICENSE"><img src="https://img.shields.io/npm/l/turkce-slug.svg" alt="license"></a>
<a href="https://officalbluehair.github.io/turkce-slug/"><img src="https://img.shields.io/badge/demo-live-d7202b" alt="demo"></a>

**npm:** https://www.npmjs.com/package/turkce-slug/v/0.2.0 ·
**Canlı demo:** https://officalbluehair.github.io/turkce-slug/ ·
**GitHub:** https://github.com/OfficalBlueHair/turkce-slug ·
**Dev.to:** https://dev.to/officalbluehair/turkce-slug-uretirken-iiii-sorununu-cozmek-7la

- [Türkçe](#türkçe)
- [English](#english)

---

## Türkçe

### Nedir?

`turkce-slug`, Türkçe metinleri URL dostu ASCII slug'lara çevirir, Türkçe
büyük/küçük harf kurallarına uygun dönüşümler, alfabetik sıralama, dosya adı
temizliği, benzersiz slug üretimi ve doğrulama yapar. Tek bir çalışma zamanı
bağımlılığı yoktur; Node.js ve modern tarayıcılarda çalışır. Ayrıca doğrudan
terminalden kullanılabilen bir CLI aracı içerir.

### Neden gerekli?

JavaScript'in varsayılan `toLowerCase()` ve `toUpperCase()` davranışı Türkçe
için doğru değildir:

```js
"İSTANBUL".toLowerCase(); // "i̇stanbul" (i + birleşik nokta)
"IĞDIR".toLowerCase();    // "iğdir"  (Türkçede "ığdır" olmalı)
"istanbul".toUpperCase(); // "ISTANBUL" (Türkçede "İSTANBUL" olmalı)
```

Aynı sorun "I", "ı", "İ" ve "i" harflerini işleyen birçok slug
kütüphanesinde de görülür. `turkce-slug` bu dört harfi açık kurallarla
işler ve slug üretiminde sonucu ortamın locale ayarına bırakmaz.

### Diğer kütüphanelerle karşılaştırma

Aşağıdaki çıktılar 2 Kasım 2026'da, kütüphanelerin **varsayılan**
ayarlarıyla ölçüldü (`slugify` 1.6.9, `@sindresorhus/slugify` 3.0.1,
`limax` 4.2.3, `slug` 12.0.1):

| Girdi | turkce-slug | slugify | @sindresorhus/slugify | limax | slug |
| --- | --- | --- | --- | --- | --- |
| `İSTANBUL` | `istanbul` | `ISTANBUL` | `istanbul` | `istanbul` | `istanbul` |
| `IĞDIR` | `igdir` | `IGDIR` | `igdir` | `igdir` | `igdir` |
| `İstanbul'da Iğdır` | `istanbulda-igdir` | `Istanbul'da-Igdir` | `istanbul-da-igdir` | `istanbulda-igdir` | `istanbulda-igdir` |
| `ŞÜKRÜ ÇAĞLAR` | `sukru-caglar` | `SUKRU-CAGLAR` | `s-ue-kr-ue-caglar` | `suekrue-caglar` | `sukru-caglar` |
| `Mesafe: 100 Km / Gün` | `mesafe-100-km-gun` | `Mesafe:-100-Km-Gun` | `mesafe-100-km-guen` | `mesafe-100-km-guen` | `mesafe-100-km-gun` |

Notlar:

- `slugify` doğru sonucu `{ lower: true, strict: true }` seçenekleriyle verir;
  varsayılanı büyük harfi, kesme işaretini ve `!` gibi karakterleri korur.
- `@sindresorhus/slugify` ve `limax`, Almanca transliterasyon kuralıyla
  `ü → ue` yaptığı için `ŞÜKRÜ` kelimesini bozar.
- `slug` bu örneklerde Türkçe slug'ı doğru üretir; ancak Türkçe büyük/küçük
  harf fonksiyonları, sıralama, benzersiz slug üretici, CLI ve korpus
  doğrulaması sunmaz.

| Özellik | turkce-slug | slugify | @sindresorhus/slugify | limax | slug |
| --- | --- | --- | --- | --- | --- |
| Ayar gerekmeden Türkçe çıktı | ✅ | ⚠️ `lower` + `strict` | ⚠️ `ü → ue` | ⚠️ `ü → ue` | ✅ |
| Türkçe case & sıralama fonksiyonları | ✅ | ❌ | ❌ | ❌ | ❌ |
| Sembol genişletme, stop words, `decamelize` | ✅ | ❌ | ⚠️ kısmi | ❌ | ❌ |
| Çakışma yönetimi (`createSlugger`) & CLI | ✅ | ❌ | ❌ | ❌ | ❌ |
| Runtime bağımlılığı | 0 | 0 | 2 | 3 | 0 |
| 616.760 kelimelik korpus doğrulaması | ✅ | ❌ | ❌ | ❌ | ❌ |

### Kurulum

```bash
npm install turkce-slug
```

### Kullanım

ESM:

```ts
import {
  slugify,
  createSlugger,
  uniqueSlug,
  slugifyFilename,
  isValidSlug,
  toLowercaseTr,
  toUppercaseTr,
  capitalizeTr,
  titleCaseTr,
  asciify,
  equalsIgnoreCaseTr,
  compareTr,
  sortTr,
  removePunctuation,
} from "turkce-slug";

slugify("İSTANBUL");                 // "istanbul"
slugify("IĞDIR");                    // "igdir"
slugify("İstanbul'da Iğdır");        // "istanbulda-igdir"
slugify("Çok Güzel Bir Başlık!");    // "cok-guzel-bir-baslik"
slugify("ŞÜKRÜ ÇAĞLAR");             // "sukru-caglar"
slugify("Mesafe: 100 Km / Gün");     // "mesafe-100-km-gun"
slugify("Café İstanbul\u200B & Straße"); // "cafe-istanbul-strasse"

toLowercaseTr("IĞDIR");              // "ığdır"
toUppercaseTr("ışık");               // "IŞIK"
capitalizeTr("iĞDIR");               // "İğdır"
titleCaseTr("istanbul güzel şehir"); // "İstanbul Güzel Şehir"
asciify("Çığ Şoförü Ömür Ünal!");    // "Cig Soforu Omur Unal!"
equalsIgnoreCaseTr("KIRIK", "kırık"); // true
equalsIgnoreCaseTr("KIRIK", "kirik"); // false
sortTr(["zeytin", "çay", "ırmak", "irmik", "ördek", "ozan", "şeker", "su"]);
// ["çay", "ırmak", "irmik", "ozan", "ördek", "su", "şeker", "zeytin"]
compareTr("çay", "ırmak");           // < 0
removePunctuation("Merhaba, dünya!"); // "Merhaba dünya"
```

CommonJS:

```js
const { slugify, toLowercaseTr } = require("turkce-slug");

slugify("Çok Güzel");  // "cok-guzel"
toLowercaseTr("ISIK"); // "ısık"
```

Seçenekler:

```ts
slugify("Çok Güzel", { separator: "_" });              // "cok_guzel"
slugify("Çok Güzel", { lowercase: false });            // "Cok-Guzel"
slugify("Çok güzel bir başlık örneği", {
  maxLength: 10,
});                                                    // "cok-guzel"
slugify("Mesafe: 100 Km", { preserveNumbers: false }); // "mesafe-km"
slugify("Kahve & Çay", { expandSymbols: true });       // "kahve-ve-cay"
slugify("%50 İndirim + 100₺", { expandSymbols: true }); // "yuzde-50-indirim-arti-100-tl"
slugify("C++ ve C# ile .NET Core", {
  customReplacements: { "C++": "cpp", "C#": "csharp", ".NET": "dotnet" },
});                                                    // "cpp-ve-csharp-ile-dotnet-core"
slugify("turkceSlugV2", { decamelize: true });         // "turkce-slug-v-2"
slugify("HTMLParserModulu", { decamelize: true });     // "html-parser-modulu"
slugify("İstanbul ve Ankara için En İyi Rehber", {
  removeStopWords: true,
});                                                    // "istanbul-ankara-en-iyi-rehber"
slugify("Bursa ve İznik Gezisi", {
  removeStopWords: ["gezisi"],
});                                                    // "bursa-ve-iznik"
```

Benzersiz slug üretici (`createSlugger` & `uniqueSlug`), dosya adı temizliği (`slugifyFilename`) ve doğrulama (`isValidSlug`):

```ts
// Çakışmasız (collision-free) slug üretimi
const slugger = createSlugger({ maxLength: 16 });
slugger.slug("Merhaba Dünya"); // "merhaba-dunya"
slugger.slug("Merhaba Dünya"); // "merhaba-dunya-2"
slugger.slug("Merhaba Dünya"); // "merhaba-dunya-3"
slugger.has("merhaba-dunya");  // true
slugger.size();                // 3
slugger.reset();

uniqueSlug("Çok Uzun Bir Başlık Denemesi", ["cok-uzun-bir"], { maxLength: 13 });
// "cok-uzun-2"

// Dosya adı (uzantıyı koruyarak)
slugifyFilename("Rapor (2026) - İstanbul Şubesi.PDF");
// "rapor-2026-istanbul-subesi.pdf"
slugifyFilename("fotoğraf.JPEG", { lowercaseExtension: false });
// "fotograf.JPEG"

// Doğrulama
isValidSlug("istanbul-2026");                    // true
isValidSlug("istanbul--2026");                   // false
isValidSlug("-istanbul");                        // false
isValidSlug("İstanbul");                         // false
isValidSlug("con");                              // false
isValidSlug("Istanbul", { allowUppercase: true }); // true
```

### CLI Kullanımı

Terminalden doğrudan veya `stdin` üzerinden kullanılabilir:

```bash
npx turkce-slug "İstanbul'da Güzel Bir Gün"
# istanbulda-guzel-bir-gun

npx turkce-slug --expand-symbols --stop-words "İstanbul & Ankara için Rehber"
# istanbul-ankara-rehber

echo "Rapor (2026) - İstanbul.PDF" | npx turkce-slug --filename
# rapor-2026-istanbul.pdf
```

| Bayrak | Açıklama |
| --- | --- |
| `-s, --separator <str>` | Kelime ayırıcısı (varsayılan: `"-"`) |
| `-m, --max-length <num>` | Maksimum karakter uzunluğu |
| `--no-lowercase` | Büyük/küçük harfi korur |
| `--no-numbers` | Rakamları kaldırır |
| `--expand-symbols` | `&`, `%`, `+`, `₺`, `$`, `€`, `£`, `°` vb. sembolleri Türkçe kelimeye çevirir |
| `--decamelize` | `camelCase` / `PascalCase` sınırlarını böler |
| `--stop-words` | Türkçe etkisiz kelimeleri çıkarır |
| `--filename` | Uzantıyı koruyarak dosya adı slug'ı üretir |
| `-h, --help` | Yardım mesajını gösterir |

### Demo

**Canlı:** https://officalbluehair.github.io/turkce-slug/

Yerel:

```bash
npm run demo
# http://127.0.0.1:4173
```

Tarayıcıda canlı `slugify`, Türkçe case dönüşümleri ve 4.205 kelimelik
otomatik doğrulama testi. Demo, paketi önce build eder.

### API

| Fonksiyon | Açıklama | Dönüş |
| --- | --- | --- |
| `slugify(text, options?)` | Metni Türkçe farkındalığıyla ASCII slug'a çevirir. | `string` |
| `uniqueSlug(text, existingSlugs, options?)` | Mevcut slug listesine göre çakışmasız slug üretir. | `string` |
| `createSlugger(options?)` | Durumlu (stateful) benzersiz slug üreticisi oluşturur (`slug`, `has`, `reset`, `size`). | `Slugger` |
| `slugifyFilename(filename, options?)` | Uzantıyı koruyarak dosya adı slug'ı üretir. | `string` |
| `isValidSlug(value, options?)` | Değerin geçerli ve rezerve olmayan bir ASCII slug olduğunu doğrular. | `boolean` |
| `toLowercaseTr(text)` | Türkçe kurallarına göre küçük harfe çevirir. | `string` |
| `toUppercaseTr(text)` | Türkçe kurallarına göre büyük harfe çevirir. | `string` |
| `capitalizeTr(text)` | İlk karakteri büyütür, kalanını küçültür. | `string` |
| `titleCaseTr(text)` | Her kelimenin ilk harfini büyütür. | `string` |
| `asciify(text, options?)` | Boşluk ve noktalamayı bozmadan Türkçe/Latin karakterleri ASCII'ye çevirir. | `string` |
| `equalsIgnoreCaseTr(a, b)` | Locale bağımsız Türkçe büyük/küçük harf duyarsız eşitlik kontrolü. | `boolean` |
| `compareTr(a, b)` | Türk alfabesine göre deterministik karşılaştırıcı. | `number` |
| `sortTr(items, descending?)` | Diziyi Türk alfabesi sırasına göre sıralayıp yeni bir dizi döner. | `string[]` |
| `removePunctuation(text)` | Noktalama ve sembolleri temizler, boşlukları normalize eder. | `string` |

`slugify` girdi `string` değilse `TypeError` fırlatır. `separator` boş string
olamaz. Boş string, yalnızca noktalama veya yalnızca emoji içeren girdiler
için `""` döner.

### Türkçe karakter dönüşümü

Varsayılan `lowercase: true` ile slug çıktısındaki karşılıklar:

| Türkçe | ASCII |
| --- | --- |
| `ç`, `Ç` | `c` |
| `ğ`, `Ğ` | `g` |
| `ı`, `I` | `i` |
| `İ`, `i` | `i` |
| `ö`, `Ö` | `o` |
| `ş`, `Ş` | `s` |
| `ü`, `Ü` | `u` |
| `â`, `Â` | `a` |
| `î`, `Î` | `i` |
| `û`, `Û` | `u` |

`lowercase: false` kullanıldığında kaynak harfin büyüklüğü korunur:
`Ç → C`, `Ğ → G`, `İ → I`, `I → I`, `Ö → O`, `Ş → S`, `Ü → U`.
Dotless `ı` için ASCII'de büyük harf karşılığı olmadığından `ı → i` olur.

`transliterateLatin: true` (varsayılan) ile genişletilmiş Latin aksanları ve
ligatürler de dönüştürülür (`é → e`, `ß → ss`, `æ → ae`, `œ → oe`, `ø → o`,
`ł → l`, `đ → d`, `þ → th`). Görünmez karakterler (`\u200B-\u200D`, `\uFEFF`,
`\u00AD`, `\u2060`) otomatik temizlenir. Emoji ve desteklenmeyen harfler
kelime sınırı olarak işlenir.

`expandSymbols: true` ile desteklenen semboller:

| Sembol | Çıktı | Sembol | Çıktı |
| :---: | :--- | :---: | :--- |
| `&` | `ve` | `£` | `sterlin` |
| `%` | `yuzde` | `°` | `derece` |
| `+` | `arti` | `²` | `2` |
| `₺` | `tl` | `³` | `3` |
| `$` | `dolar` | `@` | `at` |
| `€` | `euro` | `©` / `®` / `™` | `copyright` / `registered` / `tm` |

### `slugify` seçenekleri

| Seçenek | Tip | Varsayılan | Açıklama |
| --- | --- | --- | --- |
| `separator` | `string` | `"-"` | Kelimeler arasına konur. Boş string olamaz. |
| `lowercase` | `boolean` | `true` | ASCII'ye çevrilen metni küçültür. |
| `trim` | `boolean` | `true` | Baş ve sondaki separator'ları temizler. |
| `maxLength` | `number` | yok | Maksimum slug uzunluğu. |
| `preserveNumbers` | `boolean` | `true` | Sayıları korur; `false` ise rakamları kaldırır. |
| `expandSymbols` | `boolean` | `false` | `&`, `%`, `+`, `₺`, `$`, `€` vb. sembolleri Türkçe kelimeye çevirir. |
| `customReplacements` | `Record<string, string>` | yok | Tokenizasyon öncesi uygulanacak özel eşlemeler. |
| `decamelize` | `boolean` | `false` | `camelCase` ve `PascalCase` sınırlarını böler. |
| `removeStopWords` | `boolean \| readonly string[]` | `false` | `true` ile yerleşik Türkçe etkisiz kelimeleri veya özel listeyi çıkarır. |
| `transliterateLatin` | `boolean` | `true` | Türkçe dışı Latin aksan ve ligatürleri dönüştürür. |

`maxLength` mümkünse kelime sınırından keser ve sonucu separator ile
bitirmez. İlk kelime sınırı aşıyorsa zorunlu sert kesim yapılır.
`trim: false` baş/sondaki separator'ları korur; ancak `maxLength`
uygulandığında sondaki separator yine temizlenir.

### Test ve build

```bash
npm test          # Vitest, tek seferlik
npm run test:watch
npm run typecheck # tsc --noEmit
npm run build     # ESM + CJS + .d.ts / .d.cts + CLI
npm run dev       # tsup --watch
```

`prepublishOnly`, yayından önce typecheck, test ve build çalıştırır.

Testler, `tests/fixtures/turkish-words.ts` içindeki 4.205 kelimelik bir
Türkçe korpusunu da kapsar. Korpus, MIT lisanslı FrequencyWords verisinden
türetilmiştir; kaynak ve lisans bilgisi `tests/fixtures/README.md` içindedir.
Slug üretimi harf tabanlıdır ve çalışma zamanında sözlük gerektirmez.

#### Tam korpus doğrulama (616.760 kelime)

Normal testler hızlı kalsın diye 4.205 kelimelik fixture kullanılır. Tam korpus
otonom scriptlerle indirilir, birleştirilir ve doğrulanır:

```bash
npm run corpus           # indir + oluştur + doğrula
npm run corpus:build     # sadece indir/oluştur
npm run corpus:validate  # mevcut korpusu doğrula
```

İki MIT kaynağı (FrequencyWords + Wikipedia tabanlı Turkish Wordlist) kullanılır.
616.760 benzersiz kelime `slugify`, idempotency ve Türkçe case kontrollerinden
geçirilir. Sonuç `reports/corpus-report.json`; doğrulanan tam liste
`data/turkish-words-616760.txt` olarak repoda tutulur. Ham indirmeler `.cache/`
altında kalır. Veri dosyası npm paketine girmez. Kaynak ve lisanslar:
`scripts/corpus-sources.md`.

### Katkı

1. Depoyu fork'layın ve bir dal oluşturun.
2. Davranış değişikliği için test ekleyin.
3. `npm run typecheck && npm test && npm run build` komutlarını çalıştırın.
4. Değişikliği açıklayan bir pull request açın.

Küçük, odaklı değişiklikler ve yeni testler memnuniyetle karşılanır.

### Lisans

[MIT](https://www.google.com/search?q=.%2FLICENSE) © 2026 Officalbluehair

---

## English

### What is it?

`turkce-slug` turns Turkish text into URL-friendly ASCII slugs, applies
correct Turkish casing rules, provides deterministic Turkish alphabetical
sorting, filename slugification, collision-free slug generation, validation,
and includes a built-in CLI. It has no runtime dependencies and works in
Node.js and modern browsers.

### Why?

JavaScript's default casing is wrong for Turkish:

```js
"İSTANBUL".toLowerCase(); // "i̇stanbul" (i + combining dot)
"IĞDIR".toLowerCase();    // "iğdir"  (should be "ığdır")
"istanbul".toUpperCase(); // "ISTANBUL" (should be "İSTANBUL")
```

Many slug libraries inherit the same problem. `turkce-slug` handles `I`,
`ı`, `İ`, and `i` explicitly instead of relying on the host locale.

### Comparison

Outputs below were measured on 2 November 2026 with each library's
**default** settings (`slugify` 1.6.9, `@sindresorhus/slugify` 3.0.1,
`limax` 4.2.3, `slug` 12.0.1):

| Input | turkce-slug | slugify | @sindresorhus/slugify | limax | slug |
| --- | --- | --- | --- | --- | --- |
| `İSTANBUL` | `istanbul` | `ISTANBUL` | `istanbul` | `istanbul` | `istanbul` |
| `IĞDIR` | `igdir` | `IGDIR` | `igdir` | `igdir` | `igdir` |
| `İstanbul'da Iğdır` | `istanbulda-igdir` | `Istanbul'da-Igdir` | `istanbul-da-igdir` | `istanbulda-igdir` | `istanbulda-igdir` |
| `ŞÜKRÜ ÇAĞLAR` | `sukru-caglar` | `SUKRU-CAGLAR` | `s-ue-kr-ue-caglar` | `suekrue-caglar` | `sukru-caglar` |
| `Mesafe: 100 Km / Gün` | `mesafe-100-km-gun` | `Mesafe:-100-Km-Gun` | `mesafe-100-km-guen` | `mesafe-100-km-guen` | `mesafe-100-km-gun` |

- `slugify` matches these results with `{ lower: true, strict: true }`; its
  defaults preserve case, apostrophes, and punctuation.
- `@sindresorhus/slugify` and `limax` apply German-style `ü → ue`, so
  `ŞÜKRÜ` is mangled.
- `slug` produces correct Turkish slugs here, but ships no Turkish casing
  functions, sorting, collision-free slugger, CLI, or corpus validation.

| Feature | turkce-slug | slugify | @sindresorhus/slugify | limax | slug |
| --- | --- | --- | --- | --- | --- |
| Correct Turkish output out of the box | ✅ | ⚠️ `lower` + `strict` | ⚠️ `ü → ue` | ⚠️ `ü → ue` | ✅ |
| Turkish casing & sorting functions | ✅ | ❌ | ❌ | ❌ | ❌ |
| Symbol expansion, stop words, `decamelize` | ✅ | ❌ | ⚠️ partial | ❌ | ❌ |
| Collision-free slugger & CLI | ✅ | ❌ | ❌ | ❌ | ❌ |
| Runtime dependencies | 0 | 0 | 2 | 3 | 0 |
| 616,760-word corpus validation | ✅ | ❌ | ❌ | ❌ | ❌ |

### Install

```bash
npm install turkce-slug
```

### Usage

```ts
import {
  slugify,
  createSlugger,
  uniqueSlug,
  slugifyFilename,
  isValidSlug,
  toLowercaseTr,
  toUppercaseTr,
  capitalizeTr,
  titleCaseTr,
  asciify,
  equalsIgnoreCaseTr,
  compareTr,
  sortTr,
  removePunctuation,
} from "turkce-slug";

slugify("İSTANBUL");                 // "istanbul"
slugify("IĞDIR");                    // "igdir"
slugify("İstanbul'da Iğdır");        // "istanbulda-igdir"
slugify("Çok Güzel Bir Başlık!");    // "cok-guzel-bir-baslik"
slugify("ŞÜKRÜ ÇAĞLAR");             // "sukru-caglar"
slugify("Café İstanbul\u200B & Straße"); // "cafe-istanbul-strasse"
slugify("%50 İndirim + 100₺", { expandSymbols: true }); // "yuzde-50-indirim-arti-100-tl"
slugify("C++ ve C# ile .NET Core", {
  customReplacements: { "C++": "cpp", "C#": "csharp", ".NET": "dotnet" },
});                                  // "cpp-ve-csharp-ile-dotnet-core"
slugify("turkceSlugV2", { decamelize: true }); // "turkce-slug-v-2"
slugify("İstanbul ve Ankara için En İyi Rehber", {
  removeStopWords: true,
});                                  // "istanbul-ankara-en-iyi-rehber"

const slugger = createSlugger({ maxLength: 16 });
slugger.slug("Merhaba Dünya");       // "merhaba-dunya"
slugger.slug("Merhaba Dünya");       // "merhaba-dunya-2"

slugifyFilename("Rapor (2026) - İstanbul Şubesi.PDF");
// "rapor-2026-istanbul-subesi.pdf"

isValidSlug("istanbul-2026");        // true
isValidSlug("con");                  // false

toLowercaseTr("IĞDIR");              // "ığdır"
toUppercaseTr("ışık");               // "IŞIK"
capitalizeTr("iĞDIR");               // "İğdır"
titleCaseTr("istanbul güzel şehir"); // "İstanbul Güzel Şehir"
asciify("Çığ Şoförü Ömür Ünal!");    // "Cig Soforu Omur Unal!"
equalsIgnoreCaseTr("KIRIK", "kırık"); // true
sortTr(["zeytin", "çay", "ırmak", "irmik", "ördek", "ozan", "şeker", "su"]);
// ["çay", "ırmak", "irmik", "ozan", "ördek", "su", "şeker", "zeytin"]
removePunctuation("Merhaba, dünya!"); // "Merhaba dünya"
```

CommonJS:

```js
const { slugify } = require("turkce-slug");

slugify("Çok Güzel"); // "cok-guzel"
```

### CLI Usage

```bash
npx turkce-slug "İstanbul'da Güzel Bir Gün"
# istanbulda-guzel-bir-gun

npx turkce-slug --expand-symbols --stop-words "İstanbul & Ankara için Rehber"
# istanbul-ankara-rehber

echo "Rapor (2026) - İstanbul.PDF" | npx turkce-slug --filename
# rapor-2026-istanbul.pdf
```

### Demo

**Live:** https://officalbluehair.github.io/turkce-slug/

Local:

```bash
npm run demo
# http://127.0.0.1:4173
```

An interactive browser demo with live `slugify`, Turkish casing examples, and
a 4,205-word validation run. The demo builds the package first.

### API

| Function | Description | Returns |
| --- | --- | --- |
| `slugify(text, options?)` | Creates a Turkish-aware ASCII slug. | `string` |
| `uniqueSlug(text, existingSlugs, options?)` | Generates a collision-free slug against an existing list. | `string` |
| `createSlugger(options?)` | Creates a stateful slug generator (`slug`, `has`, `reset`, `size`). | `Slugger` |
| `slugifyFilename(filename, options?)` | Slugifies a filename while preserving its extension. | `string` |
| `isValidSlug(value, options?)` | Checks whether a string is a valid, non-reserved ASCII slug. | `boolean` |
| `toLowercaseTr(text)` | Turkish-aware lowercase. | `string` |
| `toUppercaseTr(text)` | Turkish-aware uppercase. | `string` |
| `capitalizeTr(text)` | Uppercases the first character, lowercases the rest. | `string` |
| `titleCaseTr(text)` | Capitalizes every word. | `string` |
| `asciify(text, options?)` | Transliterates Turkish/Latin characters without altering spaces or punctuation. | `string` |
| `equalsIgnoreCaseTr(a, b)` | Locale-independent Turkish case-insensitive equality. | `boolean` |
| `compareTr(a, b)` | Deterministic Turkish alphabetical comparator. | `number` |
| `sortTr(items, descending?)` | Returns a new array sorted in Turkish alphabetical order. | `string[]` |
| `removePunctuation(text)` | Removes punctuation and normalizes whitespace. | `string` |

`slugify` throws a `TypeError` for non-string input. `separator` must be a
non-empty string. Empty input, punctuation-only input, and emoji-only input
return `""`.

### Character map

With the default `lowercase: true`:

| Turkish | ASCII |
| --- | --- |
| `ç`, `Ç` | `c` |
| `ğ`, `Ğ` | `g` |
| `ı`, `I` | `i` |
| `İ`, `i` | `i` |
| `ö`, `Ö` | `o` |
| `ş`, `Ş` | `s` |
| `ü`, `Ü` | `u` |
| `â`, `Â` | `a` |
| `î`, `Î` | `i` |
| `û`, `Û` | `u` |

With `lowercase: false`, source case is preserved: `Ç → C`, `Ğ → G`,
`İ → I`, `I → I`, `Ö → O`, `Ş → S`, `Ü → U`. Since ASCII has no uppercase
dotless `ı`, `ı → i`.

With `transliterateLatin: true` (default), extended Latin diacritics and
ligatures are also transliterated (`é → e`, `ß → ss`, `æ → ae`, `œ → oe`,
`ø → o`, `ł → l`, `đ → d`, `þ → th`). Invisible characters (`\u200B-\u200D`,
`\uFEFF`, `\u00AD`, `\u2060`) are stripped automatically. Emoji and unsupported
non-ASCII letters are treated as word boundaries.

### Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `separator` | `string` | `"-"` | Inserted between words. Must not be empty. |
| `lowercase` | `boolean` | `true` | Lowercases the transliterated text. |
| `trim` | `boolean` | `true` | Removes leading and trailing separators. |
| `maxLength` | `number` | none | Maximum slug length. |
| `preserveNumbers` | `boolean` | `true` | Keeps digits; when `false`, digits are removed. |
| `expandSymbols` | `boolean` | `false` | Expands `&`, `%`, `+`, `₺`, `$`, `€`, etc. into Turkish words. |
| `customReplacements` | `Record<string, string>` | none | Custom replacements applied before tokenization. |
| `decamelize` | `boolean` | `false` | Splits `camelCase` and `PascalCase` boundaries. |
| `removeStopWords` | `boolean \| readonly string[]` | `false` | Removes built-in Turkish stop words (`true`) or a custom list. |
| `transliterateLatin` | `boolean` | `true` | Transliterates non-Turkish Latin diacritics and ligatures. |

`maxLength` prefers a word boundary and never leaves a trailing separator.
If the first word is longer than the limit, a hard cut is used. With
`trim: false`, boundary separators are preserved; a `maxLength` cut still
removes a trailing separator.

### Test and build

```bash
npm test
npm run test:watch
npm run typecheck
npm run build
npm run dev
```

The test suite includes a 4,205-word Turkish corpus in
`tests/fixtures/turkish-words.ts`. It is derived from MIT-licensed
FrequencyWords data; see `tests/fixtures/README.md` for source and license
details. Transliteration is character-based and does not require a runtime
dictionary.

#### Full corpus validation (616,760 words)

The regular suite keeps a fast 4,205-word fixture. The full corpus is
downloaded, merged, and validated by standalone scripts:

```bash
npm run corpus
npm run corpus:build
npm run corpus:validate
```

Two MIT sources (FrequencyWords and a Wikipedia-derived Turkish wordlist) are
used. 616,760 unique words are checked for ASCII output, idempotency, and
Turkish casing. The result is written to `reports/corpus-report.json`; the
validated corpus is committed as `data/turkish-words-616760.txt`, while raw
downloads stay in `.cache/`. The data file is not published in the npm
package. Sources and licenses: `scripts/corpus-sources.md`.

### Contributing

1. Fork the repository and create a branch.
2. Add a test for any behavior change.
3. Run `npm run typecheck && npm test && npm run build`.
4. Open a pull request describing the change.

Small, focused changes and new tests are welcome.

### License

[MIT](./LICENSE) © 2026 Officalbluehair
