/** Arabic-Indic or Persian digits typed on a phone become 0-9; anything else is dropped. */
export const latinDigits = (text: string): string =>
  text.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)).replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0)).replace(/\D/g, "");

/** "YYYY-MM-DD" from typed day, month and year, or undefined until all three are there. */
export const dateFromParts = (input: { d: string; m: string; y: string }): string | undefined =>
  input.d && input.m && input.y.length === 4 ? `${input.y}-${input.m.padStart(2, "0")}-${input.d.padStart(2, "0")}` : undefined;
