import { describe, expect, it } from "vitest";
import { maskNames, unmaskSearchIntent, unmaskTeacherIntents } from "./mask";
import { normalizeArabic } from "./normalize";

const roster = [
  { id: "s1", name: "ليان المالكي" },
  { id: "s2", name: "أحمد علي" },
  { id: "s3", name: "أحمد علي الخطيب" },
  { id: "s4", name: "سلمى" },
];
const words = roster.flatMap((r) => normalizeArabic(r.name).split(" "));
const leaks = (text: string) => normalizeArabic(text).split(/[\s،,.]+/).flatMap((w) => [w, w.slice(1)]).filter((w) => words.includes(w));

describe("maskNames: no name of the user's students leaves the phone (PRD §22)", () => {
  it.each([
    "قبضت ستمئة من ليان وغياب أحمد",
    "خلصت مع ليان المالكي، أخذنا المعادلات",
    "سامر غاب وليان دفعت ٣٠٠",
    "أستاذة فيزياء لسلمى أونلاين",
    "أحمد علي دفع ألف، وأحمد علي الخطيب غاب",
    "قال «ليان» إنها تعبت، و(سلمى) أيضاً، و\"أحمد\"",
    "أرسلت الواجب بسلمى وفليان، كأحمد، ولليان",
    "راجعت مع سلماها، والمالكي غاب",
    "لَيان غابت 🎉 ومعها سلمى",
  ])("«%s» carries no roster name", (said) => {
    const masked = maskNames(said, roster);
    expect(leaks(masked.text)).toEqual([]);
  });

  it("keeps the said form, the same token for the same name, and the longest name run", () => {
    const m = maskNames("أحمد علي الخطيب دفع، وأحمد علي الخطيب غاب، ليان.", roster);
    expect(m.text).toBe("S1 دفع، وS1 غاب، S2.");
    expect(m.names).toEqual({ S1: "أحمد علي الخطيب", S2: "ليان" });
  });

  it("does not mask «على» when a student is called علي", () => {
    const m = maskNames("غاب علي، وأخذنا الدرس على السبورة", [{ id: "a", name: "علي" }]);
    expect(m.text).toBe("غاب S1، وأخذنا الدرس على السبورة");
  });

  it("never turns a hand-typed «S1» into a name", () => {
    const m = maskNames("S1 غاب وليان دفعت", roster);
    expect(m.text).toBe("S1 غاب وQ1 دفعت");
    expect(unmaskTeacherIntents([{ kind: "attendance", who: { name: "S1" }, outcome: "done" }], m.names)[0]).toMatchObject({ who: { name: "S1" } });
  });

  it("leaves names on nobody's list as typed, so the rules can ask about them", () => {
    expect(maskNames("غياب كريم", roster).text).toBe("غياب كريم");
  });

  it("puts the names back into every intent field", () => {
    const { names } = maskNames("وليان وسلمى", roster);
    const back = unmaskTeacherIntents([
      { kind: "payment", who: { name: "وS1" }, amountText: "ستمية" },
      { kind: "note", who: { name: "S2" }, covered: "راجعنا مع S1", homework: "S2" },
    ], names);
    expect(back).toEqual([
      { kind: "payment", who: { name: "وليان" }, amountText: "ستمية" },
      { kind: "note", who: { name: "سلمى" }, covered: "راجعنا مع ليان", homework: "سلمى" },
    ]);
    expect(unmaskSearchIntent({ childHints: ["S2"] }, names).childHints).toEqual(["سلمى"]);
  });
});
