const ARABIC_ZERO = 0x0660;
const PERSIAN_ZERO = 0x06f0;

/**
 * A whole amount typed by a person, as a number. Arabic-Indic and Persian
 * digits count like ASCII ones; separators and anything else are ignored.
 * Returns 0 when there are no digits.
 */
export function parseAmount(text: string): number {
  const ascii = text.replace(/[٠-٩۰-۹]/g, (d) => {
    const code = d.charCodeAt(0);
    return String(code - (code >= PERSIAN_ZERO ? PERSIAN_ZERO : ARABIC_ZERO));
  });
  const digits = ascii.replace(/\D/g, "");
  return digits ? Number(digits) : 0;
}
