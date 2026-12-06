import { describe, expect, it } from "vitest";
import { rankTeachers, weightedRating } from "./rank";

describe("weightedRating (PRD 16.9 examples)", () => {
  it("pulls a single 5-star review toward the mean", () => {
    expect(weightedRating({ sum: 5, count: 1 })).toBeCloseTo(4.33, 2);
  });

  it("keeps twenty 4.8s close to 4.8", () => {
    expect(weightedRating({ sum: 96, count: 20 })).toBeCloseTo(4.68, 2);
  });
});

describe("rankTeachers (PRD 17.2)", () => {
  it("orders by soonest free time, then rating, with no-time teachers last", () => {
    const ranked = rankTeachers([
      { id: "none", ratingSum: 50, ratingCount: 10 },
      { id: "later", firstFreeSlot: 200, ratingSum: 50, ratingCount: 10 },
      { id: "soon-low", firstFreeSlot: 100, ratingSum: 4, ratingCount: 1 },
      { id: "soon-high", firstFreeSlot: 100, ratingSum: 96, ratingCount: 20 },
    ]);
    expect(ranked.map((c) => c.id)).toEqual(["soon-high", "soon-low", "later", "none"]);
  });
});
