import { describe, expect, it } from "vitest";
import {
  createSlugger,
  isValidSlug,
  slugify,
  slugifyFilename,
  uniqueSlug,
} from "../src/index.js";

describe("slugify core & new features", () => {
  it("handles standard Turkish characters and apostrophes", () => {
    expect(slugify("İstanbul'da Şık & Güzel Bir Gün")).toBe(
      "istanbulda-sik-guzel-bir-gun"
    );
    expect(slugify("Iğdır'ın Çığlıkları Özgür Ülkede")).toBe(
      "igdirin-cigliklari-ozgur-ulkede"
    );
  });

  it("expands Turkish symbols when expandSymbols is true", () => {
    expect(slugify("Kahve & Çay", { expandSymbols: true })).toBe("kahve-ve-cay");
    expect(slugify("%50 İndirim + 100₺", { expandSymbols: true })).toBe(
      "yuzde-50-indirim-arti-100-tl"
    );
    expect(slugify("20°C / 10€", { expandSymbols: true })).toBe(
      "20-derece-c-10-euro"
    );
  });

  it("applies customReplacements before tokenization", () => {
    expect(
      slugify("C++ ve C# ile .NET Core", {
        customReplacements: { "C++": "cpp", "C#": "csharp", ".NET": "dotnet" },
      })
    ).toBe("cpp-ve-csharp-ile-dotnet-core");
  });

  it("splits camelCase and PascalCase when decamelize is true", () => {
    expect(slugify("turkceSlugV2", { decamelize: true })).toBe(
      "turkce-slug-v-2"
    );
    expect(slugify("HTMLParserModulu", { decamelize: true })).toBe(
      "html-parser-modulu"
    );
  });

  it("removes Turkish stop words when removeStopWords is enabled", () => {
    expect(
      slugify("İstanbul ve Ankara için En İyi Rehber", {
        removeStopWords: true,
      })
    ).toBe("istanbul-ankara-en-iyi-rehber");
    expect(slugify("ve ile", { removeStopWords: true })).toBe("ve-ile");
    expect(
      slugify("Bursa ve İznik Gezisi", { removeStopWords: ["gezisi"] })
    ).toBe("bursa-ve-iznik");
  });

  it("transliterates extended Latin diacritics and invisible characters", () => {
    expect(slugify("Café İstanbul\u200B & Straße")).toBe(
      "cafe-istanbul-strasse"
    );
  });

  it("creates collision-free slugs with createSlugger and uniqueSlug", () => {
    const slugger = createSlugger({ maxLength: 16 });
    expect(slugger.slug("Merhaba Dünya")).toBe("merhaba-dunya");
    expect(slugger.slug("Merhaba Dünya")).toBe("merhaba-dunya-2");
    expect(slugger.slug("Merhaba Dünya")).toBe("merhaba-dunya-3");
    expect(slugger.size()).toBe(3);

    expect(
      uniqueSlug("Çok Uzun Bir Başlık Denemesi", ["cok-uzun-bir"], {
        maxLength: 13,
      })
    ).toBe("cok-uzun-2");
  });

  it("slugifies filenames while preserving extensions", () => {
    expect(slugifyFilename("Rapor (2026) - İstanbul Şubesi.PDF")).toBe(
      "rapor-2026-istanbul-subesi.pdf"
    );
    expect(slugifyFilename("fotoğraf.JPEG", { lowercaseExtension: false })).toBe(
      "fotograf.JPEG"
    );
  });

  it("validates slugs with isValidSlug", () => {
    expect(isValidSlug("istanbul-2026")).toBe(true);
    expect(isValidSlug("istanbul--2026")).toBe(false);
    expect(isValidSlug("-istanbul")).toBe(false);
    expect(isValidSlug("İstanbul")).toBe(false);
    expect(isValidSlug("con")).toBe(false);
    expect(isValidSlug("Istanbul", { allowUppercase: true })).toBe(true);
  });
});
