import { describe, expect, it } from "vitest";
import { deletionImpact, detachFromDeletedGuardian, isQuietDeletion } from "./deletion";
import { checkName, DEFAULT_NOTICE_PREFS, toggleNotice } from "./settings";

describe("checkName", () => {
  it("trims and folds spaces, like sign-up", () => {
    expect(checkName("  رنا   الحلبي ")).toEqual({ ok: true, value: "رنا الحلبي" });
  });
  it("refuses an empty name", () => {
    expect(checkName("   ")).toEqual({ ok: false, error: "name_required" });
  });
});

describe("notice preferences", () => {
  it("starts with everything on", () => {
    expect(Object.values(DEFAULT_NOTICE_PREFS).every(Boolean)).toBe(true);
  });
  it("toggles one kind and leaves the rest", () => {
    const off = toggleNotice(DEFAULT_NOTICE_PREFS, "notes");
    expect(off.notes).toBe(false);
    expect(off.plans).toBe(true);
    expect(toggleNotice(off, "notes")).toEqual(DEFAULT_NOTICE_PREFS);
  });
});

describe("deletionImpact (PRD §16.11)", () => {
  const plans = [{ status: "active" as const }, { status: "paused" as const }, { status: "offered" as const }, { status: "ended" as const }];
  it("ends running plans, declines open offers, and lists balances that are not zero", () => {
    const impact = deletionImpact({
      plans,
      balances: [
        { teacherId: "t1", studentId: "s1", balance: 1200 },
        { teacherId: "t2", studentId: "s1", balance: 0 },
        { teacherId: "t3", studentId: "s2", balance: -300 },
      ],
    });
    expect(impact.plansToEnd).toBe(2);
    expect(impact.offersToDecline).toBe(1);
    expect(impact.openBalances.map((b) => b.teacherId)).toEqual(["t1", "t3"]);
    expect(isQuietDeletion(impact)).toBe(false);
  });
  it("counts what happens to a guardian's children", () => {
    const impact = deletionImpact({ plans: [], balances: [], children: [{}, {}, { phone: "0944333001" }] });
    expect(impact.childrenArchived).toBe(2);
    expect(impact.studentsUnlinked).toBe(1);
    expect(isQuietDeletion(impact)).toBe(false);
  });
  it("is quiet when nothing is running and every balance is settled", () => {
    expect(isQuietDeletion(deletionImpact({ plans: [{ status: "ended" }], balances: [{ teacherId: "t", studentId: "s", balance: 0 }] }))).toBe(true);
  });
});

describe("detachFromDeletedGuardian (PRD §21)", () => {
  const base = { guardianId: "g1", guardianPhone: "0933222001" };
  it("archives a child with no account of their own", () => {
    expect(detachFromDeletedGuardian(base, undefined)).toEqual({ ...base, archived: true });
  });
  it("unlinks a minor with their own account and leaves the teacher no number", () => {
    expect(detachFromDeletedGuardian({ ...base, phone: "0944333001" }, "minor")).toEqual({ guardianId: "", guardianPhone: "", phone: "0944333001" });
  });
  it("unlinks an adult student, who becomes their own contact", () => {
    expect(detachFromDeletedGuardian({ ...base, phone: "0944333002" }, "adult")).toEqual({ guardianId: "", guardianPhone: "0944333002", phone: "0944333002" });
  });
});
