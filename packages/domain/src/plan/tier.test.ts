import { describe, expect, it } from "vitest";
import { tierStatus } from "./tier";

describe("tierStatus (PRD H-P3: free is 3 students on a plan)", () => {
  it("free: counts toward 3, warns at 2, stops new plans at 3", () => {
    expect(tierStatus({ tier: "free", activePlanStudents: 1 })).toEqual({ tier: "free", used: 1, limit: 3, nearLimit: false, atLimit: false });
    expect(tierStatus({ tier: "free", activePlanStudents: 2 })).toMatchObject({ nearLimit: true, atLimit: false });
    expect(tierStatus({ tier: "free", activePlanStudents: 3 })).toMatchObject({ nearLimit: false, atLimit: true });
  });
  it("after a downgrade more than 3 can stay; still at the limit (nothing is deleted)", () => {
    expect(tierStatus({ tier: "free", activePlanStudents: 5 })).toMatchObject({ used: 5, atLimit: true });
  });
  it("pro: no limit", () => {
    expect(tierStatus({ tier: "free", activePlanStudents: 0 })).toMatchObject({ nearLimit: false, atLimit: false });
    expect(tierStatus({ tier: "pro", activePlanStudents: 0 })).toEqual({ tier: "pro", used: 0, nearLimit: false, atLimit: false });
    expect(tierStatus({ tier: "pro", activePlanStudents: 12 })).toEqual({ tier: "pro", used: 12, nearLimit: false, atLimit: false });
  });
});
