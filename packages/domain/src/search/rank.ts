import type { Instant } from "../time/units";

/** Bayesian average (PRD 16.9): a single 5-star review must not beat twenty 4.8s. */
export const RATING_PRIOR = { weight: 5, mean: 4.2 } as const;
/** Below this many reviews the profile shows "new teacher" instead of a number. */
export const MIN_REVIEWS_TO_SHOW = 3;

export function weightedRating(input: { sum: number; count: number }): number {
  return (RATING_PRIOR.weight * RATING_PRIOR.mean + input.sum) / (RATING_PRIOR.weight + input.count);
}

export interface RankCandidate {
  id: string;
  firstFreeSlot?: Instant;
  ratingSum: number;
  ratingCount: number;
}

/**
 * v1 ordering (PRD 17.2): soonest free time first, then weighted rating.
 * Teachers with no free time in the horizon go last.
 */
export function rankTeachers<T extends RankCandidate>(candidates: T[]): T[] {
  const slot = (c: T) => c.firstFreeSlot ?? Number.POSITIVE_INFINITY;
  return [...candidates].sort((a, b) => {
    if (slot(a) !== slot(b)) return slot(a) - slot(b);
    return weightedRating({ sum: b.ratingSum, count: b.ratingCount }) - weightedRating({ sum: a.ratingSum, count: a.ratingCount });
  });
}
