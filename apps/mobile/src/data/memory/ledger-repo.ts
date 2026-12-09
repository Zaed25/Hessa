import {
  actsFor,
  monthlyIncome,
  confirmPayment,
  disputeCharge,
  err,
  lessonPayment,
  logPayment,
  ok,
  rejectPayment,
  reverseEntry,
  summarize,
  upholdCharge,
  withdrawPayment,
  type LedgerEntry,
  type LedgerError,
  type Party,
  type Result,
} from "@hessa/domain";
import { actorOf } from "../actor";
import type { LedgerRepository, PairLedger } from "../repositories";
import type { LedgerRecord } from "../types";
import type { MemoryStore } from "./store";

type Outcome = Result<LedgerRecord, LedgerError | "not_found">;

/** The signed-in person decides which side they act for. */
const partyOf = (store: MemoryStore): Party => (store.state.session?.role === "teacher" ? "teacher" : "family");

/**
 * Only the two sides of this ledger log a payment in it: the teacher, or the student's family
 * (the linked guardian, or the student themself, PRD §20).
 */
function ownsPair(store: MemoryStore, pair: { teacherId: string; studentId: string }): boolean {
  const session = store.state.session;
  if (!session) return false;
  if (session.role === "teacher") return session.userId === pair.teacherId;
  const student = store.state.students.find((s) => s.id === pair.studentId);
  return !!student && actsFor(actorOf(session), student);
}

/** A lesson of this pair that still has an amount to pay: a second payment for it is refused. */
function lessonOwed(store: MemoryStore, input: { teacherId: string; studentId: string; lessonId: string }): boolean {
  const lesson = store.state.lessons.find((l) => l.id === input.lessonId);
  if (!lesson || lesson.teacherId !== input.teacherId || lesson.studentId !== input.studentId) return false;
  const entries = store.state.ledger.filter((e) => e.teacherId === input.teacherId && e.studentId === input.studentId);
  return lessonPayment({ entries, lessonId: input.lessonId }) > 0;
}

export function ledgerRepo(store: MemoryStore): LedgerRepository {
  const pairOf = (e: LedgerRecord) => store.state.ledger.filter((x) => x.teacherId === e.teacherId && x.studentId === e.studentId);
  const add = (records: LedgerRecord[]) => store.update((s) => ({ ...s, ledger: [...s.ledger, ...records] }));
  const replace = (record: LedgerRecord) => store.update((s) => ({ ...s, ledger: s.ledger.map((e) => (e.id === record.id ? record : e)) }));

  /** Applies a pure ledger rule to one line and stores the result. */
  const move = (id: string, step: (entry: LedgerRecord, by: Party) => Result<LedgerEntry, LedgerError>): Outcome => {
    const entry = store.state.ledger.find((e) => e.id === id);
    if (!entry) return err("not_found");
    const result = step(entry, partyOf(store));
    if (!result.ok) return result;
    const next = { ...entry, ...result.value };
    replace(next);
    return ok(next);
  };

  const pairs = (filter: (e: LedgerRecord) => boolean): PairLedger[] => {
    const keys = [...new Set(store.state.ledger.filter(filter).map((e) => `${e.teacherId}|${e.studentId}`))];
    return keys.map((key) => {
      const [teacherId = "", studentId = ""] = key.split("|");
      const entries = store.state.ledger.filter((e) => e.teacherId === teacherId && e.studentId === studentId);
      return { teacherId, studentId, summary: summarize(entries) };
    });
  };

  return {
    forPair: async ({ teacherId, studentId }) => {
      const entries = store.state.ledger.filter((e) => e.teacherId === teacherId && e.studentId === studentId).sort((a, b) => b.at - a.at);
      return { entries, summary: summarize(entries) };
    },
    pairsForStudents: async (ids) => pairs((e) => ids.includes(e.studentId)),
    pairsForTeacher: async (teacherId) => pairs((e) => e.teacherId === teacherId),
    income: async (month) => {
      const s = store.state;
      // Always the signed-in teacher's own month; a family gets nothing.
      const me = s.session?.role === "teacher" ? s.session.userId : "";
      const result = monthlyIncome({ month, lessons: s.lessons.filter((l) => l.teacherId === me), entries: s.ledger.filter((e) => e.teacherId === me) });
      const names = Object.fromEntries(result.owing.map((o) => [o.studentId, s.students.find((x) => x.id === o.studentId)?.name ?? ""]));
      return { ...result, names };
    },
    logPayment: async ({ teacherId, studentId, amount, method, lessonId }) => {
      if (!ownsPair(store, { teacherId, studentId })) return err("not_allowed");
      if (lessonId && !lessonOwed(store, { teacherId, studentId, lessonId })) return err("invalid_state");
      const draft = logPayment({ amount, method, by: partyOf(store), now: store.state.now, lessonId });
      if (!draft.ok) return draft;
      const record = { ...draft.value, id: store.newId("pay"), teacherId, studentId };
      add([record]);
      return ok(record);
    },
    confirm: async (id) => move(id, confirmPayment),
    reject: async ({ id, reason }) => move(id, (entry, by) => rejectPayment({ entry, by, reason })),
    withdraw: async (id) => move(id, withdrawPayment),
    dispute: async (id) => move(id, (entry, by) => disputeCharge({ entry, all: pairOf(entry), by, now: store.state.now })),
    uphold: async (id) => move(id, upholdCharge),
    reverse: async ({ id, reason }) => {
      const entry = store.state.ledger.find((e) => e.id === id);
      if (!entry) return err("not_found");
      const result = reverseEntry({ entry, all: pairOf(entry), by: partyOf(store), reason, now: store.state.now });
      if (!result.ok) return result;
      const reversal = { ...result.value.reversal, id: store.newId("rev"), teacherId: entry.teacherId, studentId: entry.studentId };
      replace({ ...entry, ...result.value.original });
      add([reversal]);
      return ok(reversal);
    },
  };
}
