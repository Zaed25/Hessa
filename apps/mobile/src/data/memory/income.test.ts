import { monthOf, summarize } from "@hessa/domain";
import { describe, expect, it } from "vitest";
import { createMemoryRepositories } from "./index";

describe("المدخول (round 5d)", () => {
  it("the teacher's owing list matches each pair's ledger balance", async () => {
    const { repos, store } = createMemoryRepositories();
    repos.demo.setSession({ role: "teacher", userId: "t-lama" });
    const m = await repos.ledger.income(monthOf(store.state.now));
    for (const o of m.owing) {
      const pair = store.state.ledger.filter((e) => e.teacherId === "t-lama" && e.studentId === o.studentId);
      expect(o.balance).toBe(summarize(pair).balance);
      expect(m.names[o.studentId]).not.toBe("");
    }
    expect(m.owing.length).toBeGreaterThan(0);
  });

  it("only for the signed-in teacher: a family sees nothing", async () => {
    const { repos, store } = createMemoryRepositories();
    repos.demo.setSession({ role: "guardian", userId: "g-rana" });
    expect(await repos.ledger.income(monthOf(store.state.now))).toEqual({ lessons: 0, charged: 0, received: 0, owing: [], names: {} });
  });

  it("a confirmed payment raises this month's received", async () => {
    const { repos, store } = createMemoryRepositories();
    repos.demo.setSession({ role: "teacher", userId: "t-lama" });
    const month = monthOf(store.state.now);
    const before = await repos.ledger.income(month);
    const studentId = before.owing[0]!.studentId;
    repos.demo.setSession({ role: "guardian", userId: store.state.students.find((s) => s.id === studentId)!.guardianId });
    const logged = await repos.ledger.logPayment({ teacherId: "t-lama", studentId, amount: 200, method: "cash" });
    if (!logged.ok) throw new Error(logged.error);
    repos.demo.setSession({ role: "teacher", userId: "t-lama" });
    expect((await repos.ledger.income(month)).received).toBe(before.received);
    await repos.ledger.confirm(logged.value.id);
    expect((await repos.ledger.income(month)).received).toBe(before.received + 200);
  });
});
