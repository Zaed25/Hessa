import { normalizeArabic } from "@hessa/domain";
import { describe, expect, it } from "vitest";
import { assistantRepo } from "../../data/memory/assistant-repo";
import type { AssistantRepository } from "../../data/repositories";
import { askSearch, askTeacher } from "./ask";

const roster = [{ id: "s1", name: "ليان المالكي" }, { id: "s2", name: "سامر حداد" }];
const children = [{ id: "c1", name: "سلمى" }];

/** The stand-in parser, with every sentence it receives kept: that is what a provider would see. */
function spy(): { repo: AssistantRepository; sent: string[] } {
  const real = assistantRepo();
  const sent: string[] = [];
  return {
    sent,
    repo: {
      teacher: (t) => (sent.push(t), real.teacher(t)),
      search: (t) => (sent.push(t), real.search(t)),
    },
  };
}
const hasName = (sent: string[], people: { name: string }[]) =>
  sent.some((s) => people.some((p) => normalizeArabic(p.name).split(" ").some((w) => normalizeArabic(s).includes(w))));

describe("what leaves the phone (PRD §22.3)", () => {
  it("sends a teacher's sentence with no roster name, and still understands it", async () => {
    const { repo, sent } = spy();
    const r = await askTeacher(repo, "قبضت ستمئة من ليان وسامر غاب", roster);
    expect(hasName(sent, roster)).toBe(false);
    expect(r.ok && r.value).toEqual([
      { kind: "payment", who: { name: "ليان" }, amountText: "ستمئة" },
      // «و» stays as said; the rules read it as «and» (resolveMention).
      { kind: "attendance", who: { name: "وسامر" }, outcome: "student_absent" },
    ]);
  });

  it("sends a family's search with no child's name, and still finds the child", async () => {
    const { repo, sent } = spy();
    const r = await askSearch(repo, "أستاذة فيزياء لسلمى أونلاين", children);
    expect(hasName(sent, children)).toBe(false);
    expect(r.ok && r.value.childHints).toEqual(["سلمى"]);
  });
});
