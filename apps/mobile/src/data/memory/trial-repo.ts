import {
  acceptTrial,
  applyTimeTaken,
  approveByGuardian,
  canBookOffering,
  canRequestTrial,
  chooseCounterOption,
  counterTrial,
  declineCounter,
  declineByGuardian,
  declineTrial,
  err,
  expireIfDue,
  isSlotFree,
  MINUTE_MS,
  ok,
  reachedTeacher,
  withdrawTrial,
  type Instant,
  type Result,
  type TrialError,
  type TrialRequest,
} from "@hessa/domain";
import type { TrialActionError, TrialRepository } from "../repositories";
import type { Lesson, TrialRequestRecord } from "../types";
import { studentGate } from "./booking-gate";
import { slotQuery } from "./slot-query";
import type { MemoryStore } from "./store";

type Outcome = Result<TrialRequestRecord, TrialActionError>;

export function trialRepo(store: MemoryStore): TrialRepository {
  /** Reads close requests whose deadline passed, as the nightly job will on the server. */
  const all = (): TrialRequestRecord[] => store.state.trials.map((t) => ({ ...t, ...expireIfDue(t, store.state.now) }));
  const find = (id: string) => all().find((t) => t.id === id);
  const save = (records: TrialRequestRecord[]) =>
    store.update((s) => ({ ...s, trials: s.trials.map((t) => records.find((r) => r.id === t.id) ?? t) }));

  /** Applies a pure domain move and stores the result. */
  const move = (id: string, step: (r: TrialRequest) => Result<TrialRequest, TrialError>): Outcome => {
    const current = find(id);
    if (!current) return err("not_found");
    const result = step(current);
    if (!result.ok) return result;
    const next = { ...current, ...result.value };
    save([next]);
    return ok(next);
  };

  /** Only the guardian linked to this student answers for them. */
  const ownGuardian = (id: string, guardianId: string) => {
    const studentId = find(id)?.studentId;
    return !!guardianId && store.state.students.some((s) => s.id === studentId && s.guardianId === guardianId);
  };

  const slotFree = (r: { teacherId: string; studentId: string; durationMin: number }, start: Instant) => {
    const query = slotQuery(store.state, r);
    return !!query && isSlotFree(query, start);
  };

  /** Accept and family-pick both confirm a time: re-check it, book it, close clashing requests. */
  const confirm = (id: string, step: (r: TrialRequest) => Result<TrialRequest, TrialError>): Outcome => {
    const current = find(id);
    if (!current) return err("not_found");
    const result = step(current);
    if (!result.ok) return result;
    const start = result.value.confirmedStart!;
    if (!slotFree(current, start)) return err("slot_unavailable");
    const confirmed = { ...current, ...result.value };
    const lesson = trialLesson(store, confirmed);
    const teacher = store.state.teachers.find((t) => t.id === current.teacherId)!;
    const others = applyTimeTaken({
      requests: all().filter((t) => t.id !== id),
      taken: lesson,
      gapMin: teacher.schedule.gapMin,
      teacherId: teacher.id,
    }) as TrialRequestRecord[];
    store.update((s) => ({ ...s, lessons: [...s.lessons, lesson] }));
    save([confirmed, ...others]);
    return ok(confirmed);
  };

  return {
    forStudents: async (ids) => all().filter((t) => ids.includes(t.studentId)).sort((a, b) => b.sentAt - a.sentAt),
    // A request the guardian hasn't said yes to never reaches the teacher, however it closes.
    forTeacher: async (teacherId) => all().filter((t) => t.teacherId === teacherId && reachedTeacher(t)).sort((a, b) => a.sentAt - b.sentAt),
    send: async (input) => {
      const offering = store.state.offerings.find((o) => o.id === input.offeringId);
      const teacher = store.state.teachers.find((t) => t.id === offering?.teacherId);
      // An archived child is out of search and booking (G2).
      const child = store.state.students.find((s) => s.id === input.studentId && !s.archived);
      if (!offering || !teacher || !child) return err("not_found");
      const bookable = canBookOffering({ offering, teacher, child, actor: input.actor, mode: input.mode });
      if (!bookable.ok) return bookable;
      const gate = studentGate(store, { actor: input.actor, child, mode: input.mode });
      if (!gate.ok) return gate;
      const studentRequests = all().filter((t) => t.studentId === input.studentId);
      const allowed = canRequestTrial({ studentRequests });
      if (!allowed.ok) return allowed;
      const base = { teacherId: offering.teacherId, studentId: input.studentId, durationMin: offering.trialDurationMin };
      if (!slotFree(base, input.start)) return err("slot_unavailable");
      const record: TrialRequestRecord = {
        ...base, id: store.newId("r"), subjectId: offering.subjectId, offeringId: offering.id, mode: input.mode, trialPrice: offering.trialPrice,
        sentAt: store.state.now, proposedStart: input.start, ...(gate.value.awaitGuardian ? { status: "awaiting_guardian", heldForGuardian: true } : { status: "pending" }), counterOptions: [], message: input.message,
      };
      store.update((s) => ({ ...s, trials: [...s.trials, record] }));
      return ok(record);
    },
    // TODO(backend): every action below checks on the server that the session may act on this request.
    accept: async (id) => confirm(id, (r) => acceptTrial(r, store.state.now)),
    choose: async ({ id, option }) => confirm(id, (r) => chooseCounterOption(r, { option, now: store.state.now })),
    counter: async ({ id, options }) => move(id, (r) => counterTrial(r, { options, now: store.state.now })),
    decline: async ({ id, reason }) => move(id, (r) => declineTrial(r, { reason, now: store.state.now })),
    declineCounter: async (id) => move(id, (r) => declineCounter(r, store.state.now)),
    withdraw: async (id) => move(id, (r) => withdrawTrial(r, store.state.now)),
    guardianApprove: async ({ id, guardianId }) =>
      ownGuardian(id, guardianId) ? move(id, (r) => approveByGuardian(r, store.state.now)) : err("not_your_child"),
    guardianDecline: async ({ id, guardianId }) =>
      ownGuardian(id, guardianId) ? move(id, (r) => declineByGuardian(r, store.state.now)) : err("not_your_child"),
  };
}

function trialLesson(store: MemoryStore, request: TrialRequestRecord): Lesson {
  const offering = store.state.offerings.find((o) => o.id === request.offeringId)!;
  const start = request.confirmedStart!;
  return {
    id: store.newId("l"), teacherId: request.teacherId, studentId: request.studentId, offeringId: offering.id,
    mode: request.mode, start, end: start + request.durationMin * MINUTE_MS, status: "scheduled",
    price: request.trialPrice ?? offering.trialPrice, isTrial: true, fromPlan: false,
  };
}
