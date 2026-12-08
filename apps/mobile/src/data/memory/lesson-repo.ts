import {
  AVAILABILITY_RULES,
  canRecord,
  chargeEntryFor,
  countActivePlanStudents,
  err,
  ok,
  previewFamilyCancellation,
  reverseEntry,
  type CancellationPolicy,
} from "@hessa/domain";
import type { LessonRepository } from "../repositories";
import type { LedgerRecord, Lesson } from "../types";
import type { MemoryStore } from "./store";

export function lessonRepo(store: MemoryStore): LessonRepository {
  const sorted = (items: Lesson[]) => [...items].sort((a, b) => a.start - b.start);
  const find = (id: string) => store.state.lessons.find((l) => l.id === id);
  const policyOf = (lesson: Lesson): CancellationPolicy => store.state.teachers.find((t) => t.id === lesson.teacherId)?.policy ?? "half";

  /** Sets a lesson's outcome and writes its charge, if any, in one change. */
  const setOutcome = (lesson: Lesson, status: Lesson["status"], extra: LedgerRecord[] = []) => {
    const draft = chargeEntryFor({ status, price: lesson.price, policy: policyOf(lesson), lessonId: lesson.id, now: store.state.now });
    const charge = draft ? [{ ...draft, id: store.newId("c"), teacherId: lesson.teacherId, studentId: lesson.studentId }] : [];
    store.update((s) => ({
      ...s,
      lessons: s.lessons.map((l) => (l.id === lesson.id ? { ...l, status } : l)),
      ledger: [...s.ledger, ...extra, ...charge],
    }));
    return { lessonId: lesson.id, amount: draft?.amount ?? 0 };
  };

  return {
    byTeacher: async (teacherId) => sorted(store.state.lessons.filter((l) => l.teacherId === teacherId)),
    byStudent: async (studentId) => sorted(store.state.lessons.filter((l) => l.studentId === studentId)),
    get: async (id) => find(id),
    activePlanStudents: async (teacherId) =>
      countActivePlanStudents({
        lessons: store.state.lessons.filter((l) => l.teacherId === teacherId),
        now: store.state.now,
        horizonDays: AVAILABILITY_RULES.horizonDays,
      }),
    record: async ({ lessonId, status }) => {
      const lesson = find(lessonId);
      if (!lesson) return err("not_found");
      const allowed = canRecord({ lesson, status, now: store.state.now });
      return allowed.ok ? ok(setOutcome(lesson, status)) : allowed;
    },
    previewCancel: async (lessonId) => {
      const lesson = find(lessonId);
      if (!lesson || lesson.status !== "scheduled" || lesson.start <= store.state.now) return undefined;
      return previewFamilyCancellation({ lessonStart: lesson.start, cancelAt: store.state.now, price: lesson.price, policy: policyOf(lesson) });
    },
    cancelByFamily: async (lessonId) => {
      const lesson = find(lessonId);
      if (!lesson) return err("not_found");
      if (lesson.status !== "scheduled" || lesson.start <= store.state.now) return err("invalid_state");
      const preview = previewFamilyCancellation({ lessonStart: lesson.start, cancelAt: store.state.now, price: lesson.price, policy: policyOf(lesson) });
      setOutcome(lesson, preview.status);
      return ok(preview);
    },
    correct: async ({ lessonId, status, reason }) => {
      const lesson = find(lessonId);
      if (!lesson) return err("not_found");
      if (lesson.status === "scheduled" || status === "scheduled") return err("invalid_state");
      const pair = store.state.ledger.filter((e) => e.teacherId === lesson.teacherId && e.studentId === lesson.studentId);
      const old = pair.find((e) => e.lessonId === lessonId && e.kind === "charge" && !pair.some((r) => r.reversalOf === e.id));
      if (!old) return ok(setOutcome(lesson, status));
      const by = store.state.session?.role === "teacher" ? "teacher" : "family";
      const reversed = reverseEntry({ entry: old, all: pair, by, reason, now: store.state.now });
      if (!reversed.ok) return reversed;
      store.update((s) => ({ ...s, ledger: s.ledger.map((e) => (e.id === old.id ? { ...e, ...reversed.value.original } : e)) }));
      const reversal = { ...reversed.value.reversal, id: store.newId("rev"), teacherId: lesson.teacherId, studentId: lesson.studentId };
      return ok(setOutcome(lesson, status, [reversal]));
    },
  };
}
