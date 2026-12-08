export type LessonMode = "teacher_home" | "student_home" | "online";

export interface OfferingForMatch {
  subjectId: string;
  gradeIds: string[];
  modes: LessonMode[];
  /** Paused by the teacher (T9): out of search and new bookings; existing plans carry on. */
  paused?: boolean;
}

export interface TeacherForMatch {
  serviceAreaIds: string[];
}

export interface ChildNeed {
  subjectId: string;
  gradeId: string;
  areaId: string;
}

/**
 * Hard filters (PRD 16.9): the subject and grade must match, and at least one place must
 * work. A home visit only counts when the teacher covers the child's area.
 */
export function matchingModes(input: { offering: OfferingForMatch; teacher: TeacherForMatch; need: ChildNeed }): LessonMode[] {
  const { offering, teacher, need } = input;
  if (offering.paused) return [];
  if (offering.subjectId !== need.subjectId || !offering.gradeIds.includes(need.gradeId)) return [];
  return offering.modes.filter((mode) => mode !== "student_home" || teacher.serviceAreaIds.includes(need.areaId));
}
