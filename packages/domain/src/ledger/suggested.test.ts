import { describe, expect, it } from "vitest";
import { suggestedPayment } from "./balance";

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
