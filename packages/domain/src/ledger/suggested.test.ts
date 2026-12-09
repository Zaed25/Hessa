import { describe, expect, it } from "vitest";
import { lessonPayment, suggestedPayment } from "./balance";
import type { LedgerEntry } from "./types";

const base = { disputed: 0, charged: 0, paid: 0 };

describe("suggestedPayment (PRD §19.2)", () => {
  it("is what's left when nothing is waiting", () => {
    expect(suggestedPayment({ ...base, balance: 2_400, pendingPayments: 0 })).toBe(2_400);
  });
  it("leaves out a payment already logged and waiting for the teacher", () => {
    expect(suggestedPayment({ ...base, balance: 2_400, pendingPayments: 800 })).toBe(1_600);
  });
  it("is 0 when the family is in credit or everything is already logged", () => {
    expect(suggestedPayment({ ...base, balance: -300, pendingPayments: 0 })).toBe(0);
    expect(suggestedPayment({ ...base, balance: 800, pendingPayments: 800 })).toBe(0);
  });
});

const line = (e: Partial<LedgerEntry> & Pick<LedgerEntry, "id" | "kind" | "amount">): LedgerEntry => ({ status: "confirmed", createdBy: "teacher", at: 0, ...e });

describe("lessonPayment: paying after each lesson (PRD §20)", () => {
  const charges = [line({ id: "c1", kind: "charge", amount: 400, lessonId: "l1" }), line({ id: "c2", kind: "charge", amount: 400, lessonId: "l2" })];

  it("starts with that lesson's charge, not the whole balance", () => {
    expect(lessonPayment({ entries: charges, lessonId: "l2" })).toBe(400);
  });
  it("is what's left when that is less than the lesson", () => {
    const paidMost = [...charges, line({ id: "p1", kind: "payment", amount: -600 })];
    expect(lessonPayment({ entries: paidMost, lessonId: "l2" })).toBe(200);
  });
  it("is 0 once a payment for the lesson is logged, even while it waits for the teacher", () => {
    const logged = [...charges, line({ id: "p2", kind: "payment", amount: -400, lessonId: "l2", status: "pending", createdBy: "family" })];
    expect(lessonPayment({ entries: logged, lessonId: "l2" })).toBe(0);
    expect(lessonPayment({ entries: logged, lessonId: "l1" })).toBe(400);
  });
  it("is suggested again when the teacher rejects that payment", () => {
    const rejected = [...charges, line({ id: "p3", kind: "payment", amount: -400, lessonId: "l2", status: "rejected", createdBy: "family" })];
    expect(lessonPayment({ entries: rejected, lessonId: "l2" })).toBe(400);
  });
  it("is suggested again when that payment is withdrawn or reversed", () => {
    const withdrawn = line({ id: "p4", kind: "payment", amount: -400, lessonId: "l2", status: "rejected", createdBy: "family", reason: "withdrawn_by_family" });
    expect(lessonPayment({ entries: [...charges, withdrawn], lessonId: "l2" })).toBe(400);
    const paid = line({ id: "p5", kind: "payment", amount: -400, lessonId: "l2" });
    const undone = line({ id: "r2", kind: "reversal", amount: 400, reversalOf: "p5", reason: "ما وصلت" });
    expect(lessonPayment({ entries: [...charges, paid, undone], lessonId: "l2" })).toBe(400);
  });
  it("still counts a disputed charge, and nothing is due once the balance is paid", () => {
    const disputed = [line({ id: "c3", kind: "charge", amount: 400, lessonId: "l3", status: "disputed" })];
    expect(lessonPayment({ entries: disputed, lessonId: "l3" })).toBe(400);
    const settled = [...charges, line({ id: "p6", kind: "payment", amount: -800 })];
    expect(lessonPayment({ entries: settled, lessonId: "l2" })).toBe(0);
  });
  it("is 0 for a lesson with no charge, or whose charge was reversed", () => {
    expect(lessonPayment({ entries: charges, lessonId: "l9" })).toBe(0);
    const reversed = [...charges, line({ id: "r1", kind: "reversal", amount: -400, reversalOf: "c2", reason: "غلط" })];
    expect(lessonPayment({ entries: reversed, lessonId: "l2" })).toBe(0);
  });
});
