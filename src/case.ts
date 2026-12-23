import {
  EXTENDED_LATIN_TO_ASCII,
  INVISIBLE_CHARS,
  TURKISH_ALPHABET_ORDER,
  TURKISH_TO_ASCII,
} from "./charMaps.js";

const TURKISH_CHAR_RANK: Map<string, number> = new Map(
  Array.from(TURKISH_ALPHABET_ORDER).map((ch, idx) => [ch, idx])
);

export function toLowercaseTr(text: string): string {
  if (typeof text !== "string") {
    throw new TypeError("Expected text to be a string");
  }
  return text
    .normalize("NFC")
    .replace(/İ/g, "i")
    .replace(/I/g, "ı")
    .toLowerCase();
}

export function toUppercaseTr(text: string): string {
  if (typeof text !== "string") {
    throw new TypeError("Expected text to be a string");
  }
  return text
    .normalize("NFC")
    .replace(/i/g, "İ")
    .replace(/ı/g, "I")
    .toUpperCase();
}

export function capitalizeTr(text: string): string {
  if (typeof text !== "string") {
    throw new TypeError("Expected text to be a string");
  }
  const normalized = text.normalize("NFC");
  const chars = Array.from(normalized);
  const first = chars[0];
  if (first === undefined) {
    return "";
  }
  return toUppercaseTr(first) + toLowercaseTr(chars.slice(1).join(""));
}

export function titleCaseTr(text: string): string {
  if (typeof text !== "string") {
    throw new TypeError("Expected text to be a string");
  }
  return text
    .normalize("NFC")
    .split(/(\s+)/)
    .map((part) => (/^\s+$/.test(part) || part.length === 0 ? part : capitalizeTr(part)))
    .join("");
}

/**
 * Transliterates Turkish (and optionally extended Latin) characters to ASCII
 * without altering spaces or punctuation.
 */
export function asciify(
  text: string,
  options: { transliterateLatin?: boolean } = {}
): string {
  if (typeof text !== "string") {
    throw new TypeError("Expected text to be a string");
  }
  const { transliterateLatin = true } = options;
  let result = text.normalize("NFC").replace(INVISIBLE_CHARS, "");

  let mapped = "";
  for (const ch of result) {
    if (ch in TURKISH_TO_ASCII) {
      mapped += TURKISH_TO_ASCII[ch];
    } else if (transliterateLatin && ch in EXTENDED_LATIN_TO_ASCII) {
      mapped += EXTENDED_LATIN_TO_ASCII[ch];
    } else {
      mapped += ch;
    }
  }
  result = mapped;

  if (transliterateLatin) {
    result = result.normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC");
  }

  return result;
}

/**
 * Locale-independent Turkish case-insensitive string equality.
 * e.g. equalsIgnoreCaseTr("KIRIK", "kırık") === true, equalsIgnoreCaseTr("KIRIK", "kirik") === false
 */
export function equalsIgnoreCaseTr(a: string, b: string): boolean {
  if (typeof a !== "string" || typeof b !== "string") {
    throw new TypeError("Expected both arguments to be strings");
  }
  return toLowercaseTr(a) === toLowercaseTr(b);
}

/**
 * Locale-independent deterministic Turkish alphabetical comparator.
 * Follows: a b c ç d e f g ğ h ı i j k l m n o ö p r s ş t u ü v y z
 */
export function compareTr(a: string, b: string): number {
  if (typeof a !== "string" || typeof b !== "string") {
    throw new TypeError("Expected both arguments to be strings");
  }
  const lowerA = Array.from(toLowercaseTr(a));
  const lowerB = Array.from(toLowercaseTr(b));
  const len = Math.min(lowerA.length, lowerB.length);

  for (let i = 0; i < len; i++) {
    const chA = lowerA[i];
    const chB = lowerB[i];
    if (chA === undefined || chB === undefined || chA === chB) continue;

    const rankA = TURKISH_CHAR_RANK.get(chA);
    const rankB = TURKISH_CHAR_RANK.get(chB);

    if (rankA !== undefined && rankB !== undefined) {
      return rankA - rankB;
    }
    if (rankA !== undefined) return -1;
    if (rankB !== undefined) return 1;
    return chA < chB ? -1 : 1;
  }

  if (lowerA.length !== lowerB.length) {
    return lowerA.length - lowerB.length;
  }

  const normA = a.normalize("NFC");
  const normB = b.normalize("NFC");
  if (normA === normB) return 0;
  return normA < normB ? -1 : 1;
}

/**
 * Returns a new array sorted according to Turkish alphabetical order.
 */
export function sortTr(items: readonly string[], descending = false): string[] {
  const copy = [...items];
  copy.sort((a, b) => (descending ? compareTr(b, a) : compareTr(a, b)));
  return copy;
}
