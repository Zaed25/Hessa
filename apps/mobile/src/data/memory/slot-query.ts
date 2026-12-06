import { holdsTime, type SlotQuery } from "@hessa/domain";
import type { State } from "./store";

export function slotQuery(
  state: State,
  input: { teacherId: string; durationMin: number; studentId?: string },
): SlotQuery | undefined {
  const teacher = state.teachers.find((t) => t.id === input.teacherId);
  if (!teacher) return undefined;
  const active = state.lessons.filter((l) => holdsTime(l.status));
  return {
    schedule: teacher.schedule,
    teacherLessons: active.filter((l) => l.teacherId === teacher.id),
    studentLessons: input.studentId ? active.filter((l) => l.studentId === input.studentId) : [],
    durationMin: input.durationMin,
    now: state.now,
  };
}
