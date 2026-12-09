/**
 * Folds the spelling variants people type or a speech engine returns, so "أحمد", "احمد" and
 * "أَحْمَد" compare equal. Used for names and spoken numbers; never shown to anyone.
 */
export function normalizeArabic(text: string): string {
  return text
    .replace(/[ً-ٰٟـ]/g, "") // harakat, dagger alif, tatweel
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/\s+/g, " ")
    .trim();
}
