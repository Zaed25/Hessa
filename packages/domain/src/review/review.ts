import type { Result } from "../shared/result";

/**
 * Ratings (PRD §16.10, §21): stars and a comment only in the first release. One per account
 * per teacher, editable, allowed once two lessons with that teacher have happened (a trial
 * counts). A minor with a linked guardian does not rate: the guardian does (CLAUDE.md).
 */
export const REVIEW_MIN_LESSONS = 2;
export const REVIEW_COMMENT_MAX = 500;

export type ReviewError = "stars_invalid" | "comment_too_long" | "too_early" | "guardian_rates";

/** Only lessons that happened count; an absence or a cancellation does not. */
export function lessonsHappened(lessons: { status: string }[]): number {
  return lessons.filter((l) => l.status === "done").length;
}

export function canReview(lessonsDone: number): boolean {
  return lessonsDone >= REVIEW_MIN_LESSONS;
}

/** Stars are a whole number from 1 to 5; the comment is trimmed and may be empty. */
export function checkReview(input: { stars: number; comment: string }): Result<{ stars: number; comment: string }, ReviewError> {
  if (!Number.isInteger(input.stars) || input.stars < 1 || input.stars > 5) return { ok: false, error: "stars_invalid" };
  const comment = input.comment.trim().replace(/\s+/g, " ");
  if (comment.length > REVIEW_COMMENT_MAX) return { ok: false, error: "comment_too_long" };
  return { ok: true, value: { stars: input.stars, comment } };
}

/** The teacher's totals after a review is added, or changed from `before` stars. */
export function applyReview(totals: { sum: number; count: number }, next: number, before?: number): { sum: number; count: number } {
  return before === undefined
    ? { sum: totals.sum + next, count: totals.count + 1 }
    : { sum: totals.sum - before + next, count: totals.count };
}
