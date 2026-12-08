import { err, ok, type Result } from "../shared/result";

/*
 * "ولادي" (G2): a family adds a child itself, for the search route, edits the grade as the
 * year moves on, and archives a child who no longer needs lessons. Nothing is deleted:
 * an archived child's notes and ledger stay, and the child can be brought back.
 */

export const CHILD_RULES = { maxNameLength: 40 } as const;

export type ChildError = "name_required" | "name_too_long" | "grade_required" | "area_required" | "plan_running" | "request_open" | "lessons_booked" | "balance_open";

export interface ChildDraft {
  name: string;
  gradeId: string;
  areaId: string;
}

/** Checked on add and edit. Returns the cleaned values. */
export function validateChild(input: ChildDraft): Result<ChildDraft, ChildError> {
  const name = input.name.trim().replace(/\s+/g, " ");
  if (!name) return err("name_required");
  if (name.length > CHILD_RULES.maxNameLength) return err("name_too_long");
  if (!input.gradeId) return err("grade_required");
  if (!input.areaId) return err("area_required");
  return ok({ name, gradeId: input.gradeId, areaId: input.areaId });
}

/** What still ties the child to a teacher; any of it keeps "أرشف" closed. */
export interface ArchiveCheck {
  /** Plans offered, active or paused. */
  runningPlans: number;
  /** Trial requests waiting on either side (pending or countered). */
  openRequests: number;
  /** Booked lessons (trial or plan) not yet held. */
  upcomingLessons: number;
  /** Teachers with whom money is still owed either way; balances aren't summed, so they can't cancel out. */
  openBalances: number;
}

/**
 * A running plan blocks archiving until it ends (round 3 rule); so do an open trial request,
 * booked lessons and an open balance. Otherwise a teacher could act on a child the family no
 * longer sees, which the minor-protection rule forbids.
 */
export function canArchive(input: ArchiveCheck): Result<true, ChildError> {
  if (input.runningPlans > 0) return err("plan_running");
  if (input.openRequests > 0) return err("request_open");
  if (input.upcomingLessons > 0) return err("lessons_booked");
  if (input.openBalances > 0) return err("balance_open");
  return ok(true);
}
