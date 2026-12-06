import { describe, expect, it } from "vitest";
import { at } from "../test/clock";
import { summarize, shouldRemind } from "./balance";
import { adjust, confirmPayment, disputeCharge, logPayment, rejectPayment, reverseEntry, upholdCharge, withdrawPayment, WITHDRAWN_BY_FAMILY } from "./entries";
import type { LedgerEntry } from "./types";

const NOW = at("2026-02-20", "12:00");
const charge = (id: string, amount = 50_000, atTime = NOW): LedgerEntry => ({ id, kind: "charge", amount, status: "confirmed", createdBy: "teacher", at: atTime });
const six = ["a", "b", "c", "d", "e", "f"].map((id) => charge(id));
const withId = (draft: Omit<LedgerEntry, "id">, id: string): LedgerEntry => ({ ...draft, id });

describe("ledger (PRD 16.6, acceptance 9)", () => {
  it("keeps a family payment pending until the teacher confirms it", () => {
    const logged = logPayment({ amount: 200_000, by: "family", method: "cash", now: NOW });
    const payment = withId(logged.ok ? logged.value : (null as never), "p");
    expect(summarize([...six, payment])).toMatchObject({ balance: 300_000, pendingPayments: 200_000 });
    const confirmed = confirmPayment(payment, "teacher");
    expect(summarize([...six, confirmed.ok ? confirmed.value : payment]).balance).toBe(100_000);
    expect(confirmPayment(payment, "family")).toEqual({ ok: false, error: "not_allowed" });
  });

  it("counts a teacher-logged payment at once", () => {
    const logged = logPayment({ amount: 50_000, by: "teacher", method: "sham_cash", now: NOW });
    expect(logged.ok && logged.value.status).toBe("confirmed");
    expect(logPayment({ amount: 0, by: "family", method: "cash", now: NOW })).toEqual({ ok: false, error: "amount_invalid" });
  });

  it("lets the family withdraw their own pending payment, which then stops counting", () => {
    const payment = withId({ kind: "payment", amount: -10_000, status: "pending", createdBy: "family", at: NOW }, "p");
    const withdrawn = withdrawPayment(payment, "family");
    expect(withdrawn.ok && withdrawn.value).toMatchObject({ status: "rejected", reason: WITHDRAWN_BY_FAMILY });
    expect(summarize([charge("a"), withdrawn.ok ? withdrawn.value : payment])).toMatchObject({ balance: 50_000, pendingPayments: 0 });
    expect(withdrawPayment({ ...payment, status: "confirmed" }, "family")).toEqual({ ok: false, error: "invalid_state" });
  });

  it("rejects a payment only with a reason", () => {
    const payment = withId({ kind: "payment", amount: -10_000, status: "pending", createdBy: "family", at: NOW }, "p");
    expect(rejectPayment({ entry: payment, by: "teacher", reason: " " })).toEqual({ ok: false, error: "reason_required" });
    expect(rejectPayment({ entry: payment, by: "teacher", reason: "ما وصلني" }).ok).toBe(true);
  });

  it("lets the family dispute a charge within 48 hours; it still counts", () => {
    const old = charge("x", 50_000, NOW - 49 * 3_600_000);
    expect(disputeCharge({ entry: old, by: "family", now: NOW })).toEqual({ ok: false, error: "dispute_window_closed" });
    const disputed = disputeCharge({ entry: charge("y"), by: "family", now: NOW });
    const entry = disputed.ok ? disputed.value : charge("y");
    expect(summarize([entry])).toMatchObject({ balance: 50_000, disputed: 50_000 });
    const upheld = upholdCharge(entry, "teacher");
    expect(upheld.ok).toBe(true);
    // Once upheld, the same charge cannot be disputed again; the talk moves to chat.
    expect(upheld.ok && disputeCharge({ entry: upheld.value, by: "family", now: NOW })).toEqual({ ok: false, error: "already_disputed" });
  });

  it("corrects by a reversal line, once, keeping both (acceptance 11)", () => {
    const original = charge("z");
    const result = reverseEntry({ entry: original, all: [original], by: "teacher", reason: "الحصة ما صارت", now: NOW });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const reversal = withId(result.value.reversal, "r");
    expect(summarize([original, reversal]).balance).toBe(0);
    expect(reverseEntry({ entry: original, all: [original, reversal], by: "teacher", reason: "مرة تانية", now: NOW })).toEqual({ ok: false, error: "already_reversed" });
    expect(reverseEntry({ entry: original, all: [original], by: "family", reason: "x", now: NOW })).toEqual({ ok: false, error: "not_allowed" });
  });

  it("adds a teacher discount with a reason", () => {
    const discount = adjust({ amount: -10_000, by: "teacher", reason: "خصم أخوة", now: NOW });
    expect(discount.ok && discount.value.amount).toBe(-10_000);
    expect(adjust({ amount: -10_000, by: "teacher", reason: "", now: NOW })).toEqual({ ok: false, error: "reason_required" });
  });

  it("reminds at 4 lessons owed, at most weekly", () => {
    expect(shouldRemind({ balance: 200_000, lessonPrice: 50_000, now: NOW })).toBe(true);
    expect(shouldRemind({ balance: 150_000, lessonPrice: 50_000, now: NOW })).toBe(false);
    expect(shouldRemind({ balance: 200_000, lessonPrice: 50_000, now: NOW, lastRemindedAt: NOW - 6 * 86_400_000 })).toBe(false);
  });
});
