import { describe, expect, it } from "vitest";
import { parseAmount } from "./amount";

describe("parseAmount", () => {
  it("reads ASCII, Arabic-Indic and Persian digits alike", () => {
    expect(parseAmount("500")).toBe(500);
    expect(parseAmount("٥٠٠")).toBe(500);
    expect(parseAmount("۵۰۰")).toBe(500);
  });
  it("ignores separators and currency text", () => {
    expect(parseAmount("١٬٢٠٠ ل.س")).toBe(1200);
    expect(parseAmount("1,200")).toBe(1200);
  });
  it("is 0 when nothing was typed", () => {
    expect(parseAmount("")).toBe(0);
    expect(parseAmount("ل.س")).toBe(0);
  });
});
