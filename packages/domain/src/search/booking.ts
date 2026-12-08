import { err, ok, type Result } from "../shared/result";
import { matchingModes, type ChildNeed, type LessonMode, type OfferingForMatch, type TeacherForMatch } from "./match";

export type BookingError = "not_your_child" | "offering_paused" | "offering_mismatch" | "mode_not_allowed";

/**
 * Whether this family can book this offering for this child at this place: the child is
 * theirs, the grade is taught, and a home visit only inside the teacher's areas.
 */
export function canBookOffering(input: {
  offering: OfferingForMatch;
  teacher: TeacherForMatch;
  child: Omit<ChildNeed, "subjectId"> & { guardianId: string };
  guardianId: string;
  mode: LessonMode;
}): Result<true, BookingError> {
  if (input.child.guardianId !== input.guardianId) return err("not_your_child");
  if (input.offering.paused) return err("offering_paused");
  const need = { ...input.child, subjectId: input.offering.subjectId };
  const modes = matchingModes({ offering: input.offering, teacher: input.teacher, need });
  if (modes.length === 0) return err("offering_mismatch");
  return modes.includes(input.mode) ? ok(true) : err("mode_not_allowed");
}
