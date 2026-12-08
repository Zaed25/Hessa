import { err, ok, setupMissing, validateOffering, validatePlaces, validateSchedule, type Result } from "@hessa/domain";
import { hoursActions } from "./hours-actions";
import { offeringActions } from "./offering-actions";
import type { PlanRepository, TeacherRepository } from "../repositories";
import type { Offering, Teacher } from "../types";
import type { MemoryStore } from "./store";

/*
 * TODO(backend): the API takes the teacher from the session token, never from the request.
 * The memory version stands in for that by refusing writes for anyone but the signed-in teacher.
 */
export function teacherRepo(store: MemoryStore, plans: PlanRepository): TeacherRepository {
  const find = (id: string) => store.state.teachers.find((t) => t.id === id);
  const isMe = (id: string) => store.state.session?.role === "teacher" && store.state.session.userId === id;
  /** A teacher only edits their own record; anyone else gets "not_found", as if it weren't there. */
  const mine = (id: string) => (isMe(id) ? find(id) : undefined);
  const offeringsOf = (teacherId: string) => store.state.offerings.filter((o) => o.teacherId === teacherId);
  /** Applies a change to one teacher and returns the saved record. */
  const change = (id: string, edit: (t: Teacher) => Teacher): Result<Teacher, "not_found"> => {
    const teacher = mine(id);
    if (!teacher) return err("not_found");
    const saved = edit(teacher);
    store.update((s) => ({ ...s, teachers: s.teachers.map((t) => (t.id === id ? saved : t)) }));
    return ok(saved);
  };
  return {
    list: async () => store.state.teachers,
    get: async (id) => find(id),
    offerings: async (teacherId) => store.state.offerings.filter((o) => !teacherId || o.teacherId === teacherId),
    setupMissing: async (teacherId) => {
      const t = find(teacherId);
      if (!t) return [];
      return setupMissing({ offeringModes: offeringsOf(teacherId).map((o) => o.modes), homeAreaId: t.homeAreaId, serviceAreaIds: t.serviceAreaIds, windows: t.schedule.windows.length });
    },
    addOffering: async ({ teacherId, ...draft }) => {
      if (!mine(teacherId)) return err("not_found");
      const checked = validateOffering(draft);
      if (!checked.ok) return checked;
      const offering: Offering = { id: store.newId("o"), teacherId, ...checked.value };
      store.update((s) => ({ ...s, offerings: [...s.offerings, offering] }));
      return ok(offering);
    },
    setPlaces: async ({ teacherId, homeAreaId, serviceAreaIds }) => {
      if (!mine(teacherId)) return err("not_found");
      const modes = offeringsOf(teacherId).flatMap((o) => o.modes);
      const checked = validatePlaces({ modes, homeAreaId, serviceAreaIds });
      if (!checked.ok) return checked;
      return change(teacherId, (t) => ({ ...t, ...checked.value, homeAreaId: homeAreaId || checked.value.homeAreaId || t.homeAreaId }));
    },
    setSchedule: async ({ teacherId, schedule }) => {
      if (!mine(teacherId)) return err("not_found");
      const checked = validateSchedule(schedule);
      if (!checked.ok) return checked;
      return change(teacherId, (t) => ({ ...t, schedule: checked.value }));
    },
    setProfile: async ({ teacherId, bio, policy }) => change(teacherId, (t) => ({ ...t, bio: bio.trim(), policy })),
    ...offeringActions(store, { isMe, plans }),
    ...hoursActions(store, isMe),
  };
}
