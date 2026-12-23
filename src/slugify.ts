import { asciify, toLowercaseTr } from "./case.js";
import {
  APOSTROPHES,
  INVISIBLE_CHARS,
  RESERVED_SLUGS,
  TURKISH_STOP_WORDS,
  TURKISH_SYMBOL_MAP,
} from "./charMaps.js";
import type {
  IsValidSlugOptions,
  Slugger,
  SluggerOptions,
  SlugifyFilenameOptions,
  SlugifyOptions,
} from "./types.js";

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function applyCustomReplacements(
  text: string,
  replacements: Record<string, string>
): string {
  const entries = Object.entries(replacements).filter(([k]) => k.length > 0);
  if (entries.length === 0) return text;

  entries.sort((a, b) => b[0].length - a[0].length);
  const pattern = new RegExp(
    entries.map(([key]) => escapeRegExp(key.normalize("NFC"))).join("|"),
    "g"
  );
  const lookup = new Map(entries.map(([k, v]) => [k.normalize("NFC"), v]));
  return text.replace(pattern, (match) => lookup.get(match) ?? match);
}

function expandTurkishSymbols(text: string): string {
  let result = "";
  for (const ch of text) {
    if (ch in TURKISH_SYMBOL_MAP) {
      result += ` ${TURKISH_SYMBOL_MAP[ch]} `;
    } else {
      result += ch;
    }
  }
  return result;
}

function splitCamelCase(text: string): string {
  return text
    .replace(/([\p{Ll}\d])(\p{Lu})/gu, "$1 $2")
    .replace(/(\p{Lu}+)(\p{Lu}\p{Ll})/gu, "$1 $2")
    .replace(/(\p{L})(\d)/gu, "$1 $2")
    .replace(/(\d)(\p{L})/gu, "$1 $2");
}

function stripSeparators(slug: string, separator: string): string {
  const escaped = escapeRegExp(separator);
  return slug.replace(new RegExp(`^${escaped}+|${escaped}+$`, "g"), "");
}

function truncateSlug(slug: string, maxLength: number, separator: string): string {
  if (maxLength <= 0) return "";
  if (slug.length <= maxLength) return slug;

  const sliced = slug.slice(0, maxLength);
  const lastSepIndex = sliced.lastIndexOf(separator);

  if (lastSepIndex > 0) {
    return stripSeparators(sliced.slice(0, lastSepIndex), separator);
  }
  return stripSeparators(sliced, separator);
}

function buildStopWordSet(
  option: boolean | readonly string[] | undefined
): ReadonlySet<string> | null {
  if (!option) return null;
  if (option === true) return TURKISH_STOP_WORDS;

  const customSet = new Set<string>();
  for (const word of option) {
    const normalized = asciify(toLowercaseTr(word)).trim();
    if (normalized.length > 0) {
      customSet.add(normalized);
    }
  }
  return customSet;
}

export function slugify(text: string, options: SlugifyOptions = {}): string {
  if (typeof text !== "string") {
    throw new TypeError("Expected text to be a string");
  }

  const {
    separator = "-",
    lowercase = true,
    trim = true,
    maxLength,
    preserveNumbers = true,
    expandSymbols = false,
    customReplacements,
    decamelize = false,
    removeStopWords = false,
    transliterateLatin = true,
  } = options;

  if (typeof separator !== "string" || separator.length === 0) {
    throw new TypeError("Expected separator to be a non-empty string");
  }

  let processed = text.normalize("NFC").replace(INVISIBLE_CHARS, "");

  if (customReplacements) {
    processed = applyCustomReplacements(processed, customReplacements);
  }

  if (expandSymbols) {
    processed = expandTurkishSymbols(processed);
  }

  if (decamelize) {
    processed = splitCamelCase(processed);
  }

  processed = processed.replace(APOSTROPHES, "");
  processed = asciify(processed, { transliterateLatin });

  if (lowercase) {
    processed = processed.toLowerCase();
  }

  if (!preserveNumbers) {
    processed = processed.replace(/[0-9]+/g, " ");
  }

  let tokens: string[] = processed.match(/[A-Za-z0-9]+/g) ?? [];

  const stopWords = buildStopWordSet(removeStopWords);
  if (stopWords && tokens.length > 0) {
    const filtered = tokens.filter((token) => !stopWords.has(token.toLowerCase()));
    if (filtered.length > 0) {
      tokens = filtered;
    }
  }

  let result = tokens.join(separator);

  if (trim) {
    result = stripSeparators(result, separator);
  }

  if (typeof maxLength === "number" && Number.isFinite(maxLength)) {
    result = truncateSlug(result, Math.floor(maxLength), separator);
  }

  return result;
}

/**
 * Generates a unique slug against a collection of existing slugs by appending
 * "-2", "-3", etc. while respecting maxLength.
 */
export function uniqueSlug(
  text: string,
  existingSlugs: Iterable<string>,
  options: SlugifyOptions = {}
): string {
  const seen = existingSlugs instanceof Set ? existingSlugs : new Set(existingSlugs);
  const separator = options.separator ?? "-";
  const base = slugify(text, options);

  if (!seen.has(base)) {
    return base;
  }

  let counter = 2;
  while (true) {
    const suffix = `${separator}${counter}`;
    let candidateBase = base;
    if (typeof options.maxLength === "number" && Number.isFinite(options.maxLength)) {
      const budget = Math.max(0, Math.floor(options.maxLength) - suffix.length);
      candidateBase = truncateSlug(base, budget, separator);
    }
    const candidate = candidateBase.length > 0 ? `${candidateBase}${suffix}` : String(counter);
    if (!seen.has(candidate)) {
      return candidate;
    }
    counter++;
  }
}

/**
 * Creates a stateful slug generator that guarantees collision-free slugs.
 */
export function createSlugger(options: SluggerOptions = {}): Slugger {
  const { existingSlugs, ...baseOptions } = options;
  const seen = new Set<string>(existingSlugs ?? []);

  return {
    slug(text: string, overrideOptions?: SlugifyOptions): string {
      const merged: SlugifyOptions = { ...baseOptions, ...overrideOptions };
      const result = uniqueSlug(text, seen, merged);
      seen.add(result);
      return result;
    },
    has(slug: string): boolean {
      return seen.has(slug);
    },
    reset(): void {
      seen.clear();
    },
    size(): number {
      return seen.size;
    },
  };
}

/**
 * Slugifies a filename while cleanly preserving its extension.
 * e.g. "Rapor (2026) - İstanbul Şubesi.PDF" -> "rapor-2026-istanbul-subesi.pdf"
 */
export function slugifyFilename(
  filename: string,
  options: SlugifyFilenameOptions = {}
): string {
  if (typeof filename !== "string") {
    throw new TypeError("Expected filename to be a string");
  }

  const { lowercaseExtension = true, ...slugOptions } = options;
  const trimmed = filename.trim();
  const lastDot = trimmed.lastIndexOf(".");

  if (lastDot <= 0 || lastDot === trimmed.length - 1) {
    return slugify(trimmed, { ...slugOptions, trim: true });
  }

  const namePart = trimmed.slice(0, lastDot);
  const extPart = trimmed.slice(lastDot + 1);
  const cleanName = slugify(namePart, { ...slugOptions, trim: true });
  const cleanExt = asciify(extPart).replace(/[^A-Za-z0-9]/g, "");
  const finalExt = lowercaseExtension ? cleanExt.toLowerCase() : cleanExt;

  if (!cleanName) return finalExt;
  if (!finalExt) return cleanName;
  return `${cleanName}.${finalExt}`;
}

/**
 * Checks whether a string is a valid, clean ASCII URL slug.
 */
export function isValidSlug(
  value: string,
  options: IsValidSlugOptions = {}
): boolean {
  if (typeof value !== "string" || value.length === 0) {
    return false;
  }

  const {
    separator = "-",
    allowUppercase = false,
    minLength,
    maxLength,
    allowReserved = false,
  } = options;

  if (typeof separator !== "string" || separator.length === 0) {
    return false;
  }

  if (typeof minLength === "number" && value.length < minLength) {
    return false;
  }
  if (typeof maxLength === "number" && value.length > maxLength) {
    return false;
  }
  if (!allowReserved && RESERVED_SLUGS.has(value.toLowerCase())) {
    return false;
  }

  const charClass = allowUppercase ? "[A-Za-z0-9]+" : "[a-z0-9]+";
  const escapedSep = escapeRegExp(separator);
  const pattern = new RegExp(`^${charClass}(?:${escapedSep}${charClass})*$`);
  return pattern.test(value);
}
