import { ageBandOf, checkName, DEFAULT_NOTICE_PREFS, deletionImpact, detachFromDeletedGuardian, err, ok, toLocal, type DeletionImpact, type NoticePrefs } from "@hessa/domain";
import { actorOf } from "../actor";
import type { AccountRepository, LedgerRepository, MyAccount, PlanRepository } from "../repositories";
import type { Session } from "../types";
import type { MemoryStore, State } from "./store";

type Owner = { session: Session & { role: "guardian" | "student" } };

function owner(state: State): Owner | undefined {
  const session = state.session;
  if (!session || session.role === "teacher") return undefined;
  return { session: { ...session, role: session.role } };
}

function accountOf(state: State, { session }: Owner): MyAccount | undefined {
  const person = session.role === "guardian"
    ? state.guardians.find((g) => g.id === session.userId)
    : state.students.find((s) => s.id === session.userId);
  if (!person) return undefined;
  const prefs = state.noticePrefs[person.id] ?? DEFAULT_NOTICE_PREFS;
  return { role: session.role, id: person.id, name: person.name, phone: person.phone ?? "", prefs };
}

/** A guardian answers for all their children; a student only for themself. */
const studentIdsOf = (state: State, { session }: Owner) =>
  session.role === "student" ? [session.userId] : state.students.filter((s) => s.guardianId === session.userId).map((s) => s.id);

export function accountRepo(store: MemoryStore, deps: { plans: PlanRepository; ledger: LedgerRepository }): AccountRepository {
  const rename = (o: Owner, name: string) =>
    store.update((s) => ({
      ...s,
      guardians: s.guardians.map((g) => (o.session.role === "guardian" && g.id === o.session.userId ? { ...g, name } : g)),
      students: s.students.map((st) => (o.session.role === "student" && st.id === o.session.userId ? { ...st, name } : st)),
    }));

  // One read of plans and balances, used for both the preview and the deletion itself.
  const load = async (o: Owner) => {
    const ids = studentIdsOf(store.state, o);
    const [plans, pairs] = await Promise.all([deps.plans.forStudents(ids), deps.ledger.pairsForStudents(ids)]);
    const balances = pairs.map((p) => ({ teacherId: p.teacherId, studentId: p.studentId, balance: p.summary.balance }));
    // Only a guardian has children to detach; a student deleting their own account has none.
    const children = o.session.role === "guardian" ? store.state.students.filter((c) => c.guardianId === o.session.userId) : [];
    const impact = deletionImpact({ plans, balances, children });
    return { plans, impact };
  };
  const impact = async (o: Owner): Promise<DeletionImpact> => (await load(o)).impact;

  /** A deleted guardian's children are archived or unlinked (PRD §21), never left pointing at nobody. */
  const detachChildren = (guardianId: string) =>
    store.update((s) => ({
      ...s,
      students: s.students.map((c) => {
        if (c.guardianId !== guardianId) return c;
        const band = c.phone ? ageBandOf({ birthDate: c.birthDate, today: toLocal(s.now).date }) : undefined;
        return detachFromDeletedGuardian(c, band?.ok ? band.value : undefined);
      }),
    }));

  return {
    me: async () => {
      const o = owner(store.state);
      return o ? accountOf(store.state, o) : undefined;
    },
    rename: async (text) => {
      const o = owner(store.state);
      if (!o) return err("not_found");
      const name = checkName(text);
      if (!name.ok) return name;
      rename(o, name.value);
      const me = accountOf(store.state, o);
      return me ? ok(me) : err("not_found");
    },
    setPrefs: async (prefs: NoticePrefs) => {
      const o = owner(store.state);
      if (!o) return err("not_found");
      store.update((s) => ({ ...s, noticePrefs: { ...s.noticePrefs, [o.session.userId]: prefs } }));
      const me = accountOf(store.state, o);
      return me ? ok(me) : err("not_found");
    },
    deletionImpact: async () => {
      const o = owner(store.state);
      return o ? impact(o) : deletionImpact({ plans: [], balances: [] });
    },
    deleteAccount: async () => {
      const o = owner(store.state);
      if (!o) return err("not_found");
      const { plans, impact: done } = await load(o);
      for (const p of plans) {
        if (p.status === "active" || p.status === "paused") await deps.plans.end(p.id);
        if (p.status === "offered") await deps.plans.decline({ id: p.id, actor: actorOf(o.session) });
      }
      if (o.session.role === "guardian") detachChildren(o.session.userId);
      // The ledger is never touched: the teacher keeps every line (CLAUDE.md, PRD §16.11).
      store.update((s) => ({ ...s, deletedAccounts: [...s.deletedAccounts, o.session.userId], session: null }));
      return ok(done);
    },
  };
}
