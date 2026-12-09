import { describe, expect, it } from "vitest";
import { normalizeArabic } from "./normalize";
import { parseSpokenAmount } from "./spoken-amount";

describe("parseSpokenAmount", () => {
  it("reads a lesson price said in Syrian Arabic or MSA (PRD 19.1: 600 a lesson)", () => {
    expect(parseSpokenAmount("ستمية")).toBe(600);
    expect(parseSpokenAmount("ستّمية")).toBe(600);
    expect(parseSpokenAmount("ستمئة")).toBe(600);
    expect(parseSpokenAmount("خمسمية")).toBe(500);
    expect(parseSpokenAmount("ميتين وخمسين")).toBe(250);
  });

  it("sums thousands and hundreds", () => {
    expect(parseSpokenAmount("ألف")).toBe(1000);
    expect(parseSpokenAmount("ألف ومتين")).toBe(1200);
    expect(parseSpokenAmount("ألف وميتين")).toBe(1200);
    expect(parseSpokenAmount("ألفين وأربعمية")).toBe(2400);
    expect(parseSpokenAmount("تلات آلاف وخمسمية")).toBe(3500);
    expect(parseSpokenAmount("عشرين ألف")).toBe(20000);
  });

  it("reads 'and a half' as half of the last unit", () => {
    expect(parseSpokenAmount("ألف ونص")).toBe(1500);
    expect(parseSpokenAmount("مية ونص")).toBe(150);
  });

  it("prefers digits when the speech engine wrote them", () => {
    expect(parseSpokenAmount("٢٤٠٠")).toBe(2400);
    expect(parseSpokenAmount("600 ليرة")).toBe(600);
  });

  it("converts old pounds when the teacher says so (÷100)", () => {
    expect(parseSpokenAmount("ستين ألف قديم")).toBe(600);
    expect(parseSpokenAmount("٦٠٠٠٠ قديمة")).toBe(600);
  });

  it("is 0 when no amount was said, so the assistant asks", () => {
    expect(parseSpokenAmount("")).toBe(0);
    expect(parseSpokenAmount("شي")).toBe(0);
    expect(parseSpokenAmount("ونص")).toBe(0);
  });
});

describe("normalizeArabic", () => {
  it("folds hamza, alif maqsura, ta marbuta and harakat", () => {
    expect(normalizeArabic("أَحْمَد")).toBe("احمد");
    expect(normalizeArabic("إيمان")).toBe("ايمان");
    expect(normalizeArabic("مصطفى")).toBe("مصطفي");
    expect(normalizeArabic("فاطمة  ")).toBe("فاطمه");
  });
});
