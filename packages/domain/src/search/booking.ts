import { err, ok, type Result } from "../shared/result";
import { matchingModes, type ChildNeed, type LessonMode, type OfferingForMatch, type TeacherForMatch } from "./match";

export type BookingError = "not_your_child" | "offering_paused" | "offering_mismatch" | "mode_not_allowed";

/** Who is booking: a guardian for their child, or a student with their own account for themself (PRD §20). */
export interface BookingActor {
  role: "guardian" | "student";
  id: string;
}

/** Whether this person may act for this child: their own child, or themself. */
export const actsFor = (actor: BookingActor, child: { id: string; guardianId: string }): boolean =>
  actor.role === "guardian" ? !!actor.id && child.guardianId === actor.id : child.id === actor.id;

/**
 * Whether this family can book this offering for this child at this place: the child is
 * theirs (or the student themself), the grade is taught, and a home visit only inside the
 * teacher's areas.
 */
export function canBookOffering(input: {
  offering: OfferingForMatch;
  teacher: TeacherForMatch;
  child: Omit<ChildNeed, "subjectId"> & { id: string; guardianId: string };
  actor: BookingActor;
  mode: LessonMode;
}): Result<true, BookingError> {
  if (!actsFor(input.actor, input.child)) return err("not_your_child");
  if (input.offering.paused) return err("offering_paused");
  const need = { ...input.child, subjectId: input.offering.subjectId };
  const modes = matchingModes({ offering: input.offering, teacher: input.teacher, need });
  if (modes.length === 0) return err("offering_mismatch");
  return modes.includes(input.mode) ? ok(true) : err("mode_not_allowed");
}
