import { TEACHER_PHRASES } from "@hessa/domain";
import { describe, expect, it } from "vitest";
import { parseSearchSentence, parseTeacherSentence } from "./assistant-parse";

describe("parseTeacherSentence (the mockup's stand-in for the model)", () => {
  it.each(TEACHER_PHRASES.map((p) => [p.said, p.intents] as const))("understands «%s»", (said, intents) => {
    expect(parseTeacherSentence(said)).toEqual(intents);
  });

  it("understands nothing in small talk, so the assistant says so", () => {
    expect(parseTeacherSentence("مرحبا كيفك")).toEqual([]);
  });
});

describe("parseSearchSentence", () => {
  it("reads subject, gender, place and price", () => {
    expect(parseSearchSentence("بدي أستاذة فيزياء لسلمى أونلاين أرخص من أربعمية وخمسين")).toMatchObject({
      subject: "فيزياء", gender: "female", modes: ["online"], maxPriceText: "أربعمية وخمسين",
    });
  });

  it("reads children only from the masked tokens, never every word", () => {
    expect(parseSearchSentence("رياضيات لS1 بالبيت")?.childHints).toEqual(["S1"]);
    expect(parseSearchSentence("رياضيات لكريم")?.childHints).toEqual([]);
  });

  it("reads a home lesson and a verified-only request", () => {
    expect(parseSearchSentence("أستاذ إنكليزي موثق بالبيت")).toMatchObject({ subject: "إنكليزي", modes: ["student_home"], verifiedOnly: true });
  });

  it("returns nothing when no filter was said", () => {
    expect(parseSearchSentence("مرحبا")).toBeUndefined();
  });
});

describe("gender-neutral teacher wording (the examples on «يومي»)", () => {
  it("understands «غياب ليان» and «قبضت ستمئة من ليان»", () => {
    expect(parseTeacherSentence("غياب ليان")).toEqual([{ kind: "attendance", who: { name: "ليان" }, outcome: "student_absent" }]);
    expect(parseTeacherSentence("قبضت ستمئة من ليان")).toEqual([{ kind: "payment", who: { name: "ليان" }, amountText: "ستمئة" }]);
    expect(parseTeacherSentence("قبضت من أهل ليان ألف")).toEqual([{ kind: "payment", who: { name: "ليان" }, amountText: "ألف" }]);
  });
});

describe("an unknown subject", () => {
  it("is passed on as said, so the rules can say we do not teach it", () => {
    expect(parseSearchSentence("أستاذ كيمياء")?.subject).toBe("كيمياء");
  });
});

describe("review fixes: no invented intents", () => {
  it("does not mark the next student absent", () => {
    expect(parseTeacherSentence("سامر غاب وليان دفعت ٣٠٠")).toEqual([
      { kind: "attendance", who: { name: "سامر" }, outcome: "student_absent" },
      { kind: "payment", who: { name: "وليان" }, amountText: "٣٠٠" },
    ]);
  });

  it("does not take a time word for a name, and says each absence once", () => {
    expect(parseTeacherSentence("اليوم غاب سامر")).toEqual([{ kind: "attendance", who: { name: "سامر" }, outcome: "student_absent" }]);
  });

  it("keeps names that start with «و» whole (the rules decide)", () => {
    expect(parseTeacherSentence("وائل غاب")).toEqual([{ kind: "attendance", who: { name: "وائل" }, outcome: "student_absent" }]);
  });

  it("does not take filters or a child's name for a subject", () => {
    expect(parseSearchSentence("أستاذ أونلاين حتى ٤٥٠")?.subject).toBeUndefined();
    expect(parseSearchSentence("أستاذة موثقة")?.subject).toBeUndefined();
    expect(parseSearchSentence("أستاذة لسلمى")?.subject).toBeUndefined();
  });
});
