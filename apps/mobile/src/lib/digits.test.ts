import { describe, expect, it } from "vitest";
import { dateFromParts, latinDigits } from "./digits";

describe("typed digits", () => {
  it("reads Arabic-Indic and Persian digits and drops the rest", () => {
    expect(latinDigits("٢٠١١")).toBe("2011");
    expect(latinDigits("۱۵")).toBe("15");
    expect(latinDigits(" 0-5 ")).toBe("05");
  });
  it("builds a date only when day, month and a 4-digit year are there", () => {
    expect(dateFromParts({ d: "1", m: "5", y: "2011" })).toBe("2011-05-01");
    expect(dateFromParts({ d: "1", m: "5", y: "201" })).toBeUndefined();
    expect(dateFromParts({ d: "", m: "5", y: "2011" })).toBeUndefined();
  });
});
