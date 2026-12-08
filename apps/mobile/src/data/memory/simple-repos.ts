import { computeFreeSlots, MINUTE_MS } from "@hessa/domain";
import type {
  AvailabilityRepository,
  CatalogRepository,
  DemoRepository,
  StudentRepository,
  TeacherRepository,
} from "../repositories";
import { syncPlans } from "./plan-sync";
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

export function demoRepo(store: MemoryStore): DemoRepository {
  return {
    session: () => store.state.session,
    setSession: (session) => store.update((s) => ({ ...s, session })),
    now: () => store.state.now,
    advance: (minutes) => store.update((s) => syncPlans({ ...s, now: s.now + minutes * MINUTE_MS })),
    reset: () => store.reset(),
  };
}
