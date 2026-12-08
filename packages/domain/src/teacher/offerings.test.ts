import { describe, expect, it } from "vitest";
import { offeringImpact, plansToReprice } from "./offerings";

const plans = [
  { id: "p1", offeringId: "o-1", status: "active" },
  { id: "p2", offeringId: "o-1", status: "paused" },
  { id: "p3", offeringId: "o-1", status: "offered" },
  { id: "p4", offeringId: "o-1", status: "ended" },
  { id: "p5", offeringId: "o-2", status: "active" },
];
const requests = [
  { offeringId: "o-1", status: "pending" },
  { offeringId: "o-1", status: "countered" },
  { offeringId: "o-1", status: "confirmed" },
];

describe("what a pause or price change leaves alone (PRD §16.11)", () => {
  it("counts live plans and open requests on this subject only", () => {
    expect(offeringImpact({ offeringId: "o-1", plans, requests })).toEqual({ plans: 3, openRequests: 2 });
    expect(offeringImpact({ offeringId: "o-3", plans, requests })).toEqual({ plans: 0, openRequests: 0 });
  });
  it("reprices running and paused plans, not ones the family hasn't accepted yet", () => {
    expect(plansToReprice("o-1", plans).map((p) => p.id)).toEqual(["p1", "p2"]);
  });
});
