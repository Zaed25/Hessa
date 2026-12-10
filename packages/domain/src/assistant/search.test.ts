import { describe, expect, it } from "vitest";
import { matchSubject, resolveSearchIntent } from "./search";

const subjects = [
  { id: "math", name: "رياضيات" },
  { id: "physics", name: "فيزياء" },
  { id: "english", name: "إنكليزي" },
];
const children = [
  { id: "c1", name: "كريم" },
  { id: "c2", name: "سلمى" },
];
const ctx = { subjects, children };

describe("matchSubject", () => {
  it("matches a subject however it is spelled", () => {
    expect(matchSubject("فيزيا", subjects)).toBe("physics");
    expect(matchSubject("الفيزياء".replace("ال", ""), subjects)).toBe("physics");
    expect(matchSubject("انجليزي", subjects)).toBe("english");
    expect(matchSubject("رياضيات", subjects)).toBe("math");
  });

  it("matches nothing for an unknown subject or a too-short word", () => {
    expect(matchSubject("كيمياء", subjects)).toBeUndefined();
    expect(matchSubject("ر", subjects)).toBeUndefined();
  });
});

describe("resolveSearchIntent", () => {
  it("turns 'أستاذة فيزياء لسلمى، أونلاين، حتى أربعمية وخمسين' into the screen's filters", () => {
    const r = resolveSearchIntent(
      { subject: "فيزياء", childHints: ["سلمى"], gender: "female", modes: ["online"], maxPriceText: "أربعمية وخمسين" },
      ctx,
    );
    expect(r).toEqual({ subjectId: "physics", childId: "c2", filters: { modes: ["online"], maxPrice: 450, gender: "female" } });
  });

  it("keeps only the filters that were said", () => {
    expect(resolveSearchIntent({ subject: "رياضيات" }, ctx)).toEqual({ subjectId: "math", childId: undefined, filters: {} });
    expect(resolveSearchIntent({ verifiedOnly: true, maxPriceText: "شي" }, ctx).filters).toEqual({ verifiedOnly: true });
  });

  it("says when the subject is not one we teach, instead of searching something else", () => {
    expect(resolveSearchIntent({ subject: "كيمياء" }, ctx).unknownSubject).toBe("كيمياء");
  });

  it("ignores hints that name none of the family's children", () => {
    expect(resolveSearchIntent({ childHints: ["لبنان", "كريم"] }, ctx).childId).toBe("c1");
    expect(resolveSearchIntent({ childHints: ["حدا"] }, ctx).childId).toBeUndefined();
  });
});
