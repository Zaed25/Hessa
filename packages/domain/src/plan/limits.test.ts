import { describe, expect, it } from "vitest";
import { isAtFreeLimit } from "./limits";

describe("isAtFreeLimit (PRD 17.3)", () => {
  it("is full at 3 plan students on the free tier only", () => {
    expect(isAtFreeLimit({ tier: "free", activePlanStudents: 2 })).toBe(false);
    expect(isAtFreeLimit({ tier: "free", activePlanStudents: 3 })).toBe(true);
    expect(isAtFreeLimit({ tier: "pro", activePlanStudents: 30 })).toBe(false);
  });
});
