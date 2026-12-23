# turkce-slug

Türkçe metinler için doğru slug üretimi, Türkçe büyük/küçük harf dönüşümleri ve metin yardımcıları. **Sıfır çalışma zamanı bağımlılığı** · **ESM + CommonJS** · **TypeScript** · **CLI dahil**.

Turkish-aware slug generation, casing utilities, and text transformation helpers. **Zero runtime dependencies** · **ESM + CommonJS** · **TypeScript types included** · **CLI built-in**.

[npm version](https://www.google.com/search?q=https%3A%2F%2Fwww.npmjs.com%2Fpackage%2Fturkce-slug)
[license](https://www.google.com/search?q=.%2FLICENSE)
[zero dependencies](https://www.google.com/search?q=.%2Fpackage.json)

[Canlı Demo / Live Demo](https://officalbluehair.github.io/turkce-slug/) · [npm](https://www.google.com/search?q=https%3A%2F%2Fwww.npmjs.com%2Fpackage%2Fturkce-slug) · [GitHub](https://github.com/OfficalBlueHair/turkce-slug)

---

## Kurulum / Installation

```bash
npm install turkce-slug
```

```bash
pnpm add turkce-slug
# veya / or
yarn add turkce-slug
```

> Gereksinim / Requirement: **Node.js >= 18**

---

## Hızlı Başlangıç / Quick Start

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

slugify("İstanbul'da Şık & Güzel Bir Gün");
// "istanbulda-sik-guzel-bir-gun"

slugify("%50 İndirim + 100₺", { expandSymbols: true });
// "yuzde-50-indirim-arti-100-tl"

slugify("C++ ve C# ile .NET Core", {
  customReplacements: { "C++": "cpp", "C#": "csharp", ".NET": "dotnet" },
});
// "cpp-ve-csharp-ile-dotnet-core"

slugify("turkceSlugV2", { decamelize: true });
// "turkce-slug-v-2"

slugify("İstanbul ve Ankara için En İyi Rehber", { removeStopWords: true });
// "istanbul-ankara-en-iyi-rehber"

slugifyFilename("Rapor (2026) - İstanbul Şubesi.PDF");
// "rapor-2026-istanbul-subesi.pdf"
```

---

## `slugify(text, options?)`

Metni NFC normalizasyonu, görünmez karakter temizliği (`\u200B`, `\uFEFF`, `\u00AD` vb.), kesme işareti birleştirme ve Türkçe + genişletilmiş Latin dönüşümleriyle temiz bir URL slug'ına dönüştürür.

| Seçenek / Option | Tip / Type | Varsayılan / Default | Açıklama / Description |
| :--- | :--- | :--- | :--- |
| `separator` | `string` | `"-"` | Kelime ayırıcısı |
| `lowercase` | `boolean` | `true` | Çıktıyı Türkçe kurallarına göre küçük harfe çevirir |
| `trim` | `boolean` | `true` | Baştaki ve sondaki ayırıcıları temizler |
| `maxLength` | `number` | `undefined` | Maksimum karakter uzunluğu (kelime sınırından keser) |
| `preserveNumbers` | `boolean` | `true` | ASCII rakamlarını korur |
| `expandSymbols` | `boolean` | `false` | `&`, `%`, `+`, `₺`, `$`, `€`, `£`, `°` gibi sembolleri Türkçe kelimelere çevirir |
| `customReplacements` | `Record<string, string>` | `undefined` | Tokenizasyon öncesi uygulanacak özel eşlemeler |
| `decamelize` | `boolean` | `false` | `camelCase` ve `PascalCase` sınırlarını böler |
| `removeStopWords` | `boolean \| readonly string[]` | `false` | `true` ile yerleşik Türkçe etkisiz kelimeleri veya özel kelime listesini çıkarır |
| `transliterateLatin` | `boolean` | `true` | Türkçe dışı Latin aksan ve ligatürleri (`é`, `ß → ss`, `æ → ae`, `œ → oe`) dönüştürür |

---

## Sembol Genişletme / Symbol Expansion

`expandSymbols: true` kullanıldığında desteklenen başlıca dönüşümler:

| Sembol | Çıktı | Sembol | Çıktı |
| :---: | :--- | :---: | :--- |
| `&` | `ve` | `£` | `sterlin` |
| `%` | `yuzde` | `°` | `derece` |
| `+` | `arti` | `²` | `2` |
| `₺` | `tl` | `³` | `3` |
| `$` | `dolar` | `@` | `at` |
| `€` | `euro` | `©` / `®` / `™` | `copyright` / `registered` / `tm` |

---

## Çakışma Yönetimi / Collision-Free Slugs

### `createSlugger(options?)`

CMS, blog ve e-ticaret sistemleri için aynı başlıktan birden fazla üretildiğinde `maxLength` sınırını aşmadan otomatik `-2`, `-3` eki ekleyen durumlu (stateful) üretici:

```ts
const slugger = createSlugger({ maxLength: 16 });

slugger.slug("Merhaba Dünya"); // "merhaba-dunya"
slugger.slug("Merhaba Dünya"); // "merhaba-dunya-2"
slugger.slug("Merhaba Dünya"); // "merhaba-dunya-3"

slugger.has("merhaba-dunya"); // true
slugger.size();               // 3
slugger.reset();              // İç belleği temizler
```

### `uniqueSlug(text, existingSlugs, options?)`

Mevcut bir slug koleksiyonuna karşı tek seferlik benzersiz slug üretir:

```ts
uniqueSlug("Çok Uzun Bir Başlık Denemesi", ["cok-uzun-bir"], { maxLength: 13 });
// "cok-uzun-2"
```

---

## Dosya Adı & Doğrulama / Filename & Validation

### `slugifyFilename(filename, options?)`

Dosya uzantısını koruyarak güvenli dosya adı slug'ı üretir:

```ts
slugifyFilename("Rapor (2026) - İstanbul Şubesi.PDF");
// "rapor-2026-istanbul-subesi.pdf"

slugifyFilename("fotoğraf.JPEG", { lowercaseExtension: false });
// "fotograf.JPEG"
```

### `isValidSlug(value, options?)`

Bir değerin geçerli, temiz bir ASCII slug olup olmadığını doğrular (`con`, `prn`, `aux`, `nul` gibi rezerve isimleri de reddeder):

```ts
isValidSlug("istanbul-2026");                   // true
isValidSlug("istanbul--2026");                  // false
isValidSlug("-istanbul");                       // false
isValidSlug("İstanbul");                        // false
isValidSlug("con");                             // false
isValidSlug("Istanbul", { allowUppercase: true }); // true
```

---

## Türkçe Metin Yardımcıları / Turkish Text Utilities

```ts
// Büyük / küçük harf dönüşümleri (I/ı ve İ/i tam uyumlu)
toLowercaseTr("İSTANBUL IĞDIR");         // "istanbul ığdır"
toUppercaseTr("istanbul ığdır");         // "İSTANBUL IĞDIR"
capitalizeTr("iZMİR");                   // "İzmir"
titleCaseTr("ığdır'da güzel bir gün");   // "Iğdır'da Güzel Bir Gün"

// Boşluk ve noktalama bozulmadan ASCII dönüşümü
asciify("Çığ Şoförü Ömür Ünal!");        // "Cig Soforu Omur Unal!"

// Türkçe duyarlı büyük/küçük harf duyarsız eşitlik kontrolü
equalsIgnoreCaseTr("KIRIK", "kırık");    // true
equalsIgnoreCaseTr("KIRIK", "kirik");    // false

// Ortam locale'inden bağımsız gerçek Türk alfabesi sıralaması
sortTr(["zeytin", "çay", "ırmak", "irmik", "ördek", "ozan", "şeker", "su"]);
// ["çay", "ırmak", "irmik", "ozan", "ördek", "su", "şeker", "zeytin"]

compareTr("çay", "ırmak");               // < 0

// Türkçe harfleri koruyarak noktalama temizliği
removePunctuation("Merhaba, İstanbul'da hava (çok) güzel!");
// "Merhaba İstanbulda hava çok güzel"
```

---

## CLI Kullanımı / CLI Usage

Terminalden doğrudan veya `stdin` pipe ile kullanabilirsiniz:

```bash
npx turkce-slug "İstanbul'da Güzel Bir Gün"
# istanbulda-guzel-bir-gun

npx turkce-slug --expand-symbols --stop-words "İstanbul & Ankara için Rehber"
# istanbul-ve-ankara-rehber

echo "Rapor (2026) - İstanbul.PDF" | npx turkce-slug --filename
# rapor-2026-istanbul.pdf
```

| Bayrak / Flag | Açıklama / Description |
| :--- | :--- |
| `-s, --separator <str>` | Kelime ayırıcısı (varsayılan: `"-"`) |
| `-m, --max-length <num>` | Maksimum karakter uzunluğu |
| `--no-lowercase` | Büyük/küçük harfi korur |
| `--no-numbers` | Rakamları kaldırır |
| `--expand-symbols` | `&`, `%`, `+`, `₺`, `$`, `€` vb. sembolleri Türkçe kelimeye çevirir |
| `--decamelize` | `camelCase` / `PascalCase` sınırlarını böler |
| `--stop-words` | Türkçe etkisiz kelimeleri çıkarır |
| `--filename` | Uzantıyı koruyarak dosya adı slug'ı üretir |
| `-h, --help` | Yardım mesajını gösterir |

---

## Geliştirme & Doğrulama / Development & Verification

```bash
npm run typecheck
npm test
npm run build
```

616.760 kelimelik doğrulama korpusu testleri `tests/corpus.test.ts` içinde otomatik olarak çalışır.

---

## Lisans / License

[MIT](https://www.google.com/search?q=.%2FLICENSE) © OfficalBlueHair
