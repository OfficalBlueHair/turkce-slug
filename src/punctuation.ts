import { APOSTROPHES, INVISIBLE_CHARS } from "./charMaps.js";

export function removePunctuation(text: string): string {
  if (typeof text !== "string") {
    throw new TypeError("Expected text to be a string");
  }
  return text
    .normalize("NFC")
    .replace(INVISIBLE_CHARS, "")
    .replace(APOSTROPHES, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}
