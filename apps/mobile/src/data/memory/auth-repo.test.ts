import { describe, expect, it } from "vitest";
import { createMemoryRepositories } from "./index";

describe("signing in with a mobile number (G1)", () => {
  it("opens signed out, then signs a known parent into their account", async () => {
    const { repos } = createMemoryRepositories();
    expect(repos.demo.session()).toBeNull();
    const accounts = await repos.auth.verify({ phone: "0933 222 001", code: "123456" });
    expect(accounts.ok && accounts.value.map((a) => a.id)).toEqual(["g-rana"]);
    expect(await repos.auth.signIn({ phone: "0933222001", accountId: "g-rana" })).toEqual({ ok: true, value: { role: "guardian", userId: "g-rana" } });
    repos.auth.signOut();
    expect(repos.demo.session()).toBeNull();
  });

  it("refuses a wrong code and an account on another number", async () => {
    const { repos } = createMemoryRepositories();
    expect(await repos.auth.verify({ phone: "0933222001", code: "12" })).toEqual({ ok: false, error: "code_invalid" });
    expect(await repos.auth.signIn({ phone: "0933222001", accountId: "t-samer" })).toEqual({ ok: false, error: "not_found" });
    expect(repos.demo.session()).toBeNull();
  });

  it("signs up a new teacher hidden from search until setup", async () => {
    const { repos } = createMemoryRepositories();
    const made = await repos.auth.signUp({ adult: true, phone: "0955 000 111", role: "teacher", name: "هبة", gender: "female" });
    if (!made.ok) throw new Error(made.error);
    expect(await repos.teachers.offerings(made.value.userId)).toEqual([]);
    expect((await repos.teachers.get(made.value.userId))?.schedule.windows).toEqual([]);
  });

  it("shows a new parent the links a teacher already sent to their number", async () => {
    const { repos } = createMemoryRepositories();
    await repos.invites.add({ teacherId: "t-samer", name: "نور", gradeId: "bac-sci", offeringId: "o-samer-math", mode: "student_home", guardianPhone: "0955 000 222" });
    const made = await repos.auth.signUp({ adult: true, phone: "+963 955 000 222", role: "guardian", name: "هبة", areaId: "mezzeh" });
    if (!made.ok) throw new Error(made.error);
    expect((await repos.invites.waitingFor(made.value.userId)).map((w) => [w.childName, w.teacherName])).toEqual([["نور", "سامر الحلبي"]]);
  });
});
