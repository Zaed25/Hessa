import type { Repositories } from "../repositories";
import type { LedgerRecord, PlanRecord, ProgressNote, TrialRequestRecord } from "../types";
import { hooks, names, type Draft } from "./notice-hooks";
import type { MemoryStore } from "./store";

/** Tab routes are named with their group: "/plans" alone is both the family's and the teacher's. */
const HREF = {
  requests: "/(guardian)/requests",
  familyPlans: "/(guardian)/plans",
  schedule: "/(guardian)/schedule",
  inbox: "/(teacher)/inbox",
  teacherPlans: "/(teacher)/plans",
  day: "/(teacher)/day",
  notes: (studentId: string) => `/notes/${studentId}`,
  ledger: (r: { teacherId: string; studentId: string }) => `/ledger/${r.teacherId}/${r.studentId}`,
};

/** Trial requests (PRD §8): the teacher hears of new ones, the family of every answer. */
function trialRules(repos: Repositories, store: MemoryStore): Partial<Repositories["trials"]> {
  const n = names(store);
  const toFamily = (key: string) => (_: unknown, r: TrialRequestRecord): Draft[] =>
    [{ to: n.family(r.studentId), kind: "requests", key, params: { teacher: n.teacher(r.teacherId), child: n.child(r.studentId) }, href: HREF.requests }];
  // The family hears too: a minor's own action must never reach a teacher unseen by the guardian (CLAUDE.md).
  const toTeacher = (key: string) => (_: unknown, r: TrialRequestRecord): Draft[] => [
    { to: [r.teacherId], kind: "requests", key, params: { child: n.child(r.studentId) }, href: HREF.inbox },
    { to: n.family(r.studentId), kind: "requests", key: `${key}Family`, params: { teacher: n.teacher(r.teacherId), child: n.child(r.studentId) }, href: HREF.requests },
  ];
  // A minor's home visit waits for the guardian first (PRD §20): then only the guardian hears.
  const sent = (_: unknown, r: TrialRequestRecord): Draft[] =>
    r.status === "awaiting_guardian"
      ? [{ to: n.family(r.studentId), kind: "requests", key: "guardianAsked", params: { child: n.child(r.studentId) }, href: HREF.requests }]
      : toTeacher("trialNew")(_, r);
  const t = repos.trials;
  return {
    send: hooks.after(store, t.send, sent),
    guardianApprove: hooks.after(store, t.guardianApprove, toTeacher("trialNew")),
    guardianDecline: hooks.after(store, t.guardianDecline, toFamily("guardianDeclined")),
    accept: hooks.after(store, t.accept, toFamily("trialAccepted")),
    counter: hooks.after(store, t.counter, toFamily("trialCountered")),
    decline: hooks.after(store, t.decline, toFamily("trialDeclined")),
    choose: hooks.after(store, t.choose, toTeacher("trialChosen")),
  };
}

/** Plans: offers and price changes go to the family; answers to the teacher; pause and end to the other side. */
function planRules(repos: Repositories, store: MemoryStore): Partial<Repositories["plans"]> {
  const n = names(store);
  const draft = (key: string, r: PlanRecord, to: "family" | "teacher" | "both"): Draft[] => {
    const params = { teacher: n.teacher(r.teacherId), child: n.child(r.studentId) };
    const out: Draft[] = [];
    if (to !== "teacher") out.push({ to: n.family(r.studentId), kind: "plans", key, params, href: HREF.familyPlans });
    if (to !== "family") out.push({ to: [r.teacherId], kind: "plans", key, params, href: HREF.teacherPlans });
    return out;
  };
  const p = repos.plans;
  return {
    offer: hooks.after(store, p.offer, (_, r: PlanRecord) => draft("planOffered", r, "family")),
    changePrice: hooks.after(store, p.changePrice, (_, r: PlanRecord) => draft("priceChanged", r, "family")),
    accept: hooks.after(store, p.accept, (_, r: PlanRecord) => draft("planAccepted", r, "both")),
    decline: hooks.after(store, p.decline, (_, r: PlanRecord) => draft("planDeclined", r, "both")),
    // Whoever acted is left out by post(), so "both" reaches the other side (and a linked guardian).
    pause: hooks.after(store, p.pause, (_, r: PlanRecord) => draft("planPaused", r, "both")),
    end: hooks.after(store, p.end, (_, r: PlanRecord) => draft("planEnded", r, "both")),
  };
}

/** Notes and payments (PRD §8): a payment logged goes to the teacher and the rest of the family. */
function moneyRules(repos: Repositories, store: MemoryStore): Pick<Repositories, "notes" | "ledger"> {
  const n = names(store);
  const pay = (key: string, to: "teacher-and-family" | "family") => (_: unknown, r: LedgerRecord): Draft[] => {
    const params = { teacher: n.teacher(r.teacherId), child: n.child(r.studentId) };
    const out: Draft[] = [{ to: n.family(r.studentId), kind: "payments", key, params, href: HREF.ledger(r) }];
    if (to === "teacher-and-family") out.push({ to: [r.teacherId], kind: "payments", key, params, href: HREF.ledger(r) });
    return out;
  };
  const note = (_: unknown, r: ProgressNote): Draft[] =>
    [{ to: n.family(r.studentId), kind: "notes", key: "noteNew", params: { teacher: n.teacher(r.teacherId), child: n.child(r.studentId) }, href: HREF.notes(r.studentId) }];
  return {
    notes: { ...repos.notes, save: hooks.after(store, repos.notes.save, note) },
    ledger: {
      ...repos.ledger,
      logPayment: hooks.after(store, repos.ledger.logPayment, pay("paymentLogged", "teacher-and-family")),
      confirm: hooks.after(store, repos.ledger.confirm, pay("paymentConfirmed", "family")),
      reject: hooks.after(store, repos.ledger.reject, pay("paymentRejected", "family")),
    },
  };
}

export const noticeRuleSets = { trialRules, planRules, moneyRules, HREF };
