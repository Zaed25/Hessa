import { err, isLateNotice, lessonsHitByHoliday, lessonsOutsideHours, ok, validateHoliday } from "@hessa/domain";
import type { TeacherRepository } from "../repositories";
import type { Lesson } from "../types";
import type { MemoryStore } from "./store";

type Actions = Pick<TeacherRepository, "previewHoliday" | "addHoliday" | "removeHoliday" | "outsideHours">;

/** T4 on the signed-in teacher's own calendar. A day off cancels lessons with no fee. */
export function hoursActions(store: MemoryStore, isMe: (id: string) => boolean): Actions {
  const me = (id: string) => (isMe(id) ? store.state.teachers.find((t) => t.id === id) : undefined);
  const lessonsOf = (teacherId: string) => store.state.lessons.filter((l) => l.teacherId === teacherId);
  return {
    previewHoliday: async ({ teacherId, exception }) => {
      if (!me(teacherId)) return { lessons: [], late: 0 };
      const now = store.state.now;
      const lessons = lessonsHitByHoliday({ exception, lessons: lessonsOf(teacherId), now }).sort((a, b) => a.start - b.start);
      return { lessons, late: lessons.filter((l) => isLateNotice({ lessonStart: l.start, now })).length };
    },
    addHoliday: async ({ teacherId, exception }) => {
      const teacher = me(teacherId);
      if (!teacher) return err("not_found");
      const now = store.state.now;
      const checked = validateHoliday({ exception, existing: teacher.schedule.exceptions, now });
      if (!checked.ok) return checked;
      const hit = new Set(lessonsHitByHoliday({ exception, lessons: lessonsOf(teacherId), now }).map((l) => l.id));
      const cancel = (l: Lesson): Lesson => ({ ...l, status: "teacher_cancelled", holiday: { lateNotice: isLateNotice({ lessonStart: l.start, now }) } });
      store.update((s) => ({
        ...s,
        teachers: s.teachers.map((t) => (t.id === teacherId ? { ...t, schedule: { ...t.schedule, exceptions: [...t.schedule.exceptions, checked.value] } } : t)),
        // No ledger entry: a lesson the teacher called off costs the family nothing (PRD 16.5).
        lessons: s.lessons.map((l) => (hit.has(l.id) ? cancel(l) : l)),
      }));
      return ok({ cancelled: hit.size });
    },
    removeHoliday: async ({ teacherId, date, startMin }) => {
      const teacher = me(teacherId);
      if (!teacher) return err("not_found");
      const saved = { ...teacher, schedule: { ...teacher.schedule, exceptions: teacher.schedule.exceptions.filter((e) => e.date !== date || e.startMin !== startMin) } };
      store.update((s) => ({ ...s, teachers: s.teachers.map((t) => (t.id === teacherId ? saved : t)) }));
      return ok(saved);
    },
    outsideHours: async ({ teacherId, windows }) =>
      me(teacherId) ? lessonsOutsideHours({ windows, lessons: lessonsOf(teacherId), now: store.state.now }).sort((a, b) => a.start - b.start) : [],
  };
}
