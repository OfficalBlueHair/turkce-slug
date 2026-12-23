export interface SlugifyOptions {
  /** Word separator. Defaults to "-". */
  separator?: string;
  /** Convert output to lowercase using Turkish rules. Defaults to true. */
  lowercase?: boolean;
  /** Trim leading and trailing separators. Defaults to true. */
  trim?: boolean;
  /** Maximum length of the resulting slug (trims at word boundary when possible). */
  maxLength?: number;
  /** Keep ASCII digits in the slug. Defaults to true. */
  preserveNumbers?: boolean;
  /** Expand common Turkish/currency/math symbols (e.g. & -> ve, % -> yuzde, ₺ -> tl). Defaults to false. */
  expandSymbols?: boolean;
  /** Custom string replacements applied before tokenization (e.g. { "c++": "cpp", "c#": "csharp" }). */
  customReplacements?: Record<string, string>;
  /** Split camelCase and PascalCase boundaries (e.g. "turkceSlugV2" -> "turkce-slug-v2"). Defaults to false. */
  decamelize?: boolean;
  /** Remove Turkish stop words (true for built-in list, or pass a custom word list). Defaults to false. */
  removeStopWords?: boolean | readonly string[];
  /** Transliterate non-Turkish Latin diacritics and ligatures (e.g. é -> e, ß -> ss). Defaults to true. */
  transliterateLatin?: boolean;
}

export interface SluggerOptions extends SlugifyOptions {
  /** Pre-existing slugs to avoid colliding with. */
  existingSlugs?: Iterable<string>;
}

export interface SlugifyFilenameOptions extends Omit<SlugifyOptions, "trim"> {
  /** Convert the file extension to lowercase. Defaults to true. */
  lowercaseExtension?: boolean;
}

export interface IsValidSlugOptions {
  /** Expected separator. Defaults to "-". */
  separator?: string;
  /** Allow uppercase ASCII letters A-Z. Defaults to false. */
  allowUppercase?: boolean;
  /** Minimum allowed length. */
  minLength?: number;
  /** Maximum allowed length. */
  maxLength?: number;
  /** Allow OS/URL reserved names like ".", "..", "con", "nul". Defaults to false. */
  allowReserved?: boolean;
}

export interface Slugger {
  /** Generate a unique slug and register it internally. */
  slug: (text: string, overrideOptions?: SlugifyOptions) => string;
  /** Check if a slug has already been generated or registered. */
  has: (slug: string) => boolean;
  /** Clear all tracked slugs. */
  reset: () => void;
  /** Return the number of tracked slugs. */
  size: () => number;
}
