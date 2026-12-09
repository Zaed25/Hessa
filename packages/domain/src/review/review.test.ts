import { describe, expect, it } from "vitest";
import { applyReview, canReview, checkReview, lessonsHappened, REVIEW_COMMENT_MAX } from "./review";
import { weightedRating } from "../search/rank";

describe("when a family can rate (PRD §16.10)", () => {
  it("after two lessons that happened; a trial counts, an absence or cancellation does not", () => {
    expect(canReview(lessonsHappened([{ status: "done" }]))).toBe(false);
    expect(canReview(lessonsHappened([{ status: "done" }, { status: "student_absent" }, { status: "cancelled" }]))).toBe(false);
    expect(canReview(lessonsHappened([{ status: "done" }, { status: "done" }]))).toBe(true);
  });
});

describe("checkReview", () => {
  it("takes 1 to 5 whole stars", () => {
    expect(checkReview({ stars: 0, comment: "" })).toEqual({ ok: false, error: "stars_invalid" });
    expect(checkReview({ stars: 4.5, comment: "" })).toEqual({ ok: false, error: "stars_invalid" });
    expect(checkReview({ stars: 6, comment: "" })).toEqual({ ok: false, error: "stars_invalid" });
    expect(checkReview({ stars: 5, comment: "" })).toEqual({ ok: true, value: { stars: 5, comment: "" } });
  });
  it("tidies the comment and limits its length", () => {
    expect(checkReview({ stars: 4, comment: "  منيحة   كتير " })).toEqual({ ok: true, value: { stars: 4, comment: "منيحة كتير" } });
    expect(checkReview({ stars: 4, comment: "ا".repeat(REVIEW_COMMENT_MAX + 1) })).toEqual({ ok: false, error: "comment_too_long" });
  });
});

describe("applyReview", () => {
  it("a new review adds one; an edit replaces the old stars", () => {
    expect(applyReview({ sum: 0, count: 0 }, 5)).toEqual({ sum: 5, count: 1 });
    expect(applyReview({ sum: 5, count: 1 }, 3, 5)).toEqual({ sum: 3, count: 1 });
  });
  it("PRD example: one 5-star review gives a weighted 4.33", () => {
    expect(weightedRating(applyReview({ sum: 0, count: 0 }, 5))).toBeCloseTo(4.33, 2);
  });
});
