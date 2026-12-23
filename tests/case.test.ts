import { describe, expect, it } from "vitest";
import {
  asciify,
  capitalizeTr,
  compareTr,
  equalsIgnoreCaseTr,
  removePunctuation,
  sortTr,
  titleCaseTr,
  toLowercaseTr,
  toUppercaseTr,
} from "../src/index.js";

describe("Turkish case, sorting & asciify utilities", () => {
  it("converts Turkish uppercase and lowercase accurately", () => {
    expect(toLowercaseTr("İSTANBUL IĞDIR")).toBe("istanbul ığdır");
    expect(toUppercaseTr("istanbul ığdır")).toBe("İSTANBUL IĞDIR");
    expect(capitalizeTr("iZMİR")).toBe("İzmir");
    expect(titleCaseTr("ığdır'da güzel bir gün")).toBe("Iğdır'da Güzel Bir Gün");
  });

  it("asciifies without altering whitespace or punctuation", () => {
    expect(asciify("Çığ Şoförü Ömür Ünal!")).toBe("Cig Soforu Omur Unal!");
  });

  it("checks Turkish case-insensitive equality", () => {
    expect(equalsIgnoreCaseTr("KIRIK", "kırık")).toBe(true);
    expect(equalsIgnoreCaseTr("KIRIK", "kirik")).toBe(false);
    expect(equalsIgnoreCaseTr("İZMİR", "izmir")).toBe(true);
  });

  it("sorts strings in deterministic Turkish alphabetical order", () => {
    const words = ["zeytin", "çay", "ırmak", "irmik", "ördek", "ozan", "şeker", "su"];
    expect(sortTr(words)).toEqual([
      "çay",
      "ırmak",
      "irmik",
      "ozan",
      "ördek",
      "su",
      "şeker",
      "zeytin",
    ]);
    expect(compareTr("çay", "ırmak")).toBeLessThan(0);
  });

  it("removes punctuation while preserving Turkish letters", () => {
    expect(removePunctuation("Merhaba, İstanbul'da hava (çok) güzel!")).toBe(
      "Merhaba İstanbulda hava çok güzel"
    );
  });
});
