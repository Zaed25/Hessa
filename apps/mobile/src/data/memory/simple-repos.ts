import { AVAILABILITY_RULES, chargeFor, computeFreeSlots, DAY_MS, err, MINUTE_MS, ok } from "@hessa/domain";
import type {
  AvailabilityRepository,
  CatalogRepository,
  DemoRepository,
  LessonRepository,
  StudentRepository,
  TeacherRepository,
} from "../repositories";
import { slotQuery } from "./slot-query";
import type { MemoryStore } from "./store";

export function catalogRepo(store: MemoryStore): CatalogRepository {
  return {
    subjects: async () => store.state.subjects,
    grades: async () => store.state.grades,
    areas: async () => store.state.areas,
  };
}

export function teacherRepo(store: MemoryStore): TeacherRepository {
  return {
    list: async () => store.state.teachers,
    get: async (id) => store.state.teachers.find((t) => t.id === id),
    offerings: async (teacherId) => store.state.offerings.filter((o) => !teacherId || o.teacherId === teacherId),
  };
}

export function availabilityRepo(store: MemoryStore): AvailabilityRepository {
  return {
    freeSlots: async (input) => {
      const query = slotQuery(store.state, input);
      return query ? computeFreeSlots(query) : [];
    },
  };
}

export function studentRepo(store: MemoryStore): StudentRepository {
  return {
    byGuardian: async (guardianId) => store.state.students.filter((s) => s.guardianId === guardianId),
    get: async (id) => store.state.students.find((s) => s.id === id),
  };
}

export function lessonRepo(store: MemoryStore): LessonRepository {
  const sorted = <T extends { start: number }>(items: T[]) => [...items].sort((a, b) => a.start - b.start);
  return {
    byTeacher: async (teacherId) => sorted(store.state.lessons.filter((l) => l.teacherId === teacherId)),
    byStudent: async (studentId) => sorted(store.state.lessons.filter((l) => l.studentId === studentId)),
    activePlanStudents: async (teacherId) => {
      const { now } = store.state;
      const horizon = now + AVAILABILITY_RULES.horizonDays * DAY_MS;
      const upcoming = store.state.lessons.filter(
        (l) => l.teacherId === teacherId && l.fromPlan && l.status === "scheduled" && l.start >= now && l.start <= horizon,
      );
      return new Set(upcoming.map((l) => l.studentId)).size;
    },
    record: async ({ lessonId, status }) => {
      const lesson = store.state.lessons.find((l) => l.id === lessonId);
      if (!lesson) return err("not_found");
      // Outcomes other than a teacher apology can only be recorded once the lesson has started.
      if (status !== "teacher_cancelled" && lesson.start > store.state.now) return err("not_started");
      const teacher = store.state.teachers.find((t) => t.id === lesson.teacherId);
      const amount = chargeFor({ status, price: lesson.price, policy: teacher?.policy ?? "half" });
      store.update((s) => ({ ...s, lessons: s.lessons.map((l) => (l.id === lessonId ? { ...l, status } : l)) }));
      return ok({ lessonId, amount });
    },
  };
}

export function demoRepo(store: MemoryStore): DemoRepository {
  return {
    session: () => store.state.session,
    setSession: (session) => store.update((s) => ({ ...s, session })),
    now: () => store.state.now,
    advance: (minutes) => store.update((s) => ({ ...s, now: s.now + minutes * MINUTE_MS })),
    reset: () => store.reset(),
  };
}
