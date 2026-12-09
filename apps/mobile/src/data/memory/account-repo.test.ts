import { describe, expect, it } from "vitest";
import { createMemoryRepositories } from "./index";

// Rana (g-rana) has Karim and Salma; seed gives Karim a running plan with Lama and an open balance.
function asRana() {
  const made = createMemoryRepositories();
  made.repos.demo.setSession({ role: "guardian", userId: "g-rana" });
  return made;
}

describe("حسابي (round 5a)", () => {
  it("renames with the sign-up rule and keeps notice choices per account", async () => {
    const { repos } = asRana();
    expect(await repos.account.rename("   ")).toEqual({ ok: false, error: "name_required" });
    const renamed = await repos.account.rename("  رنا  العلي ");
    expect(renamed.ok && renamed.value.name).toBe("رنا العلي");
    const me = await repos.account.me();
    const set = await repos.account.setPrefs({ ...me!.prefs, notes: false });
    expect(set.ok && set.value.prefs.notes).toBe(false);
  });

  it("works the same for a student with their own account (PRD §20)", async () => {
    const { repos } = createMemoryRepositories();
    const signed = await repos.auth.signUp({ role: "student", phone: "0944 333 009", name: "نور", areaId: "mezzeh", gradeId: "g9", birthDate: "2010-03-01" });
    expect(signed.ok).toBe(true);
    const me = await repos.account.me();
    expect(me?.role).toBe("student");
    expect(me?.name).toBe("نور");
    expect((await repos.account.deletionImpact()).plansToEnd).toBe(0);
  });

  it("is not for teachers", async () => {
    const { repos } = createMemoryRepositories();
    repos.demo.setSession({ role: "teacher", userId: "t-lama" });
    expect(await repos.account.me()).toBeUndefined();
    expect((await repos.account.deleteAccount()).ok).toBe(false);
  });
});

describe("deleting a family account (PRD §16.11)", () => {
  it("shows the impact first, ends running plans, leaves the ledger as it was, and blocks signing in again", async () => {
    const { repos, store } = asRana();
    const impact = await repos.account.deletionImpact();
    expect(impact.plansToEnd).toBeGreaterThan(0);
    expect(impact.openBalances.length).toBeGreaterThan(0);
    const ledgerBefore = store.state.ledger;

    const done = await repos.account.deleteAccount();
    expect(done.ok).toBe(true);
    const ids = ["s-karim", "s-salma"];
    const plans = await repos.plans.forStudents(ids);
    expect(plans.some((p) => p.status === "active" || p.status === "paused" || p.status === "offered")).toBe(false);
    // Same lines, same order: nothing edited or removed. Ending a plan cancels future lessons without fees.
    expect(store.state.ledger.slice(0, ledgerBefore.length)).toEqual(ledgerBefore);
    expect(store.state.session).toBeNull();
    const accounts = await repos.auth.verify({ phone: "0933222001", code: "123456" });
    expect(accounts.ok && accounts.value.some((a) => a.id === "g-rana")).toBe(false);
  });
});

/** Nour (15) signs up and links Rana as her guardian. */
async function ranaWithLinkedMinor() {
  const made = createMemoryRepositories();
  const { repos } = made;
  const signed = await repos.auth.signUp({ role: "student", phone: "0944 333 001", name: "نور", areaId: "mezzeh", gradeId: "g9", birthDate: "2011-05-01" });
  if (!signed.ok) throw new Error(signed.error);
  const sent = await repos.students.requestGuardian({ guardianPhone: "0933 222 001" });
  if (!sent.ok) throw new Error(sent.error);
  repos.demo.setSession({ role: "guardian", userId: "g-rana" });
  await repos.students.acceptLink({ code: sent.value.code, guardianId: "g-rana" });
  return { ...made, nour: signed.value.userId };
}

describe("deleting, in detail (reviewer, PR 5a)", () => {
  it("declines open plan offers", async () => {
    const { repos } = asRana();
    const before = await repos.plans.forStudents(["s-karim", "s-salma"]);
    const offered = before.filter((p) => p.status === "offered").map((p) => p.id);
    expect(offered.length).toBeGreaterThan(0);
    expect((await repos.account.deletionImpact()).offersToDecline).toBe(offered.length);
    await repos.account.deleteAccount();
    for (const id of offered) expect((await repos.plans.get(id))?.status).toBe("declined");
  });

  it("archives children without an account and unlinks a minor with one, who can still sign in", async () => {
    const { repos, store, nour } = await ranaWithLinkedMinor();
    const impact = await repos.account.deletionImpact();
    expect(impact.childrenArchived).toBe(2);
    expect(impact.studentsUnlinked).toBe(1);
    await repos.account.deleteAccount();
    const byId = (id: string) => store.state.students.find((s) => s.id === id);
    expect(byId("s-karim")?.archived).toBe(true);
    expect(byId("s-salma")?.archived).toBe(true);
    // Like a minor who never linked: no guardian, and no number a teacher could call.
    expect(byId(nour)).toMatchObject({ guardianId: "", guardianPhone: "", phone: "0944333001" });
    const again = await repos.auth.verify({ phone: "0944333001", code: "123456" });
    expect(again.ok && again.value.map((a) => a.id)).toEqual([nour]);
  });

  it("a student deleting their own account ends their plans; the linked guardian keeps their history", async () => {
    const { repos, store, nour } = await ranaWithLinkedMinor();
    repos.demo.setSession({ role: "student", userId: nour });
    expect((await repos.account.rename("نور الحلبي")).ok).toBe(true);
    expect((await repos.account.setPrefs({ ...(await repos.account.me())!.prefs, payments: false })).ok).toBe(true);
    expect((await repos.account.deletionImpact()).childrenArchived).toBe(0);
    await repos.account.deleteAccount();
    expect((await repos.auth.verify({ phone: "0944333001", code: "123456" })).ok && store.state.deletedAccounts).toContain(nour);
    expect((await repos.students.byGuardian("g-rana")).map((s) => s.id)).toContain(nour);
  });

  it("touches no other family, teacher or setting", async () => {
    const { repos, store } = asRana();
    await repos.account.setPrefs({ ...(await repos.account.me())!.prefs, notes: false });
    const otherKids = store.state.students.filter((s) => s.guardianId === "g-other").map((s) => s.id);
    const otherPlans = JSON.stringify(await repos.plans.forStudents(otherKids));
    const otherStudents = JSON.stringify(store.state.students.filter((s) => s.guardianId === "g-other"));
    const teachers = JSON.stringify(store.state.teachers);
    const policy = store.state.policy;
    await repos.account.deleteAccount();
    expect(JSON.stringify(await repos.plans.forStudents(otherKids))).toBe(otherPlans);
    expect(JSON.stringify(store.state.students.filter((s) => s.guardianId === "g-other"))).toBe(otherStudents);
    expect(JSON.stringify(store.state.teachers)).toBe(teachers);
    expect(store.state.policy).toBe(policy);
    expect(store.state.deletedAccounts).toEqual(["g-rana"]);
  });

  it("the same number can start a new account afterwards", async () => {
    const { repos } = asRana();
    await repos.account.deleteAccount();
    const fresh = await repos.auth.signUp({ role: "guardian", phone: "0933 222 001", name: "رنا", areaId: "mezzeh", adult: true });
    expect(fresh.ok).toBe(true);
  });
});
