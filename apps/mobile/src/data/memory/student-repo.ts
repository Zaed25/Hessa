import { canArchive, err, ok, validateChild, type Result } from "@hessa/domain";
import type { LedgerRepository, StudentRepository } from "../repositories";
import type { Student } from "../types";
import { guardianLinkActions } from "./guardian-link-actions";
import type { MemoryStore } from "./store";

const RUNNING = new Set(["offered", "active", "paused"]);
const OPEN_REQUEST = new Set(["pending", "countered", "awaiting_guardian"]);

/*
 * G2 "ولادي". TODO(backend): the API takes the guardian from the session token and checks
 * the child is theirs; the memory version refuses anyone but the signed-in guardian.
 */
export function studentRepo(store: MemoryStore, ledger: LedgerRepository): StudentRepository {
  const isMe = (guardianId: string) => store.state.session?.role === "guardian" && store.state.session.userId === guardianId;
  /** The signed-in guardian's own child; anyone else's is "not_found", as if it weren't there. */
  const mine = (input: { id: string; guardianId: string }) =>
    isMe(input.guardianId) ? store.state.students.find((s) => s.id === input.id && s.guardianId === input.guardianId) : undefined;
  const save = (child: Student): Result<Student, never> => {
    store.update((s) => ({ ...s, students: s.students.map((x) => (x.id === child.id ? child : x)) }));
    return ok(child);
  };
  const archiveCheck = async (child: Student) => {
    const { state } = store;
    const pairs = await ledger.pairsForStudents([child.id]);
    return canArchive({
      runningPlans: state.plans.filter((p) => p.studentId === child.id && RUNNING.has(p.status)).length,
      openRequests: state.trials.filter((t) => t.studentId === child.id && OPEN_REQUEST.has(t.status)).length,
      upcomingLessons: state.lessons.filter((l) => l.studentId === child.id && l.status === "scheduled" && l.end > state.now).length,
      openBalances: pairs.filter((p) => p.summary.balance !== 0).length,
    });
  };
  return {
    ...guardianLinkActions(store),
    byGuardian: async (guardianId) => store.state.students.filter((s) => s.guardianId === guardianId && !s.archived),
    archived: async (guardianId) => (isMe(guardianId) ? store.state.students.filter((s) => s.guardianId === guardianId && s.archived) : []),
    homeArea: async (guardianId) => (isMe(guardianId) ? store.state.guardians.find((g) => g.id === guardianId)?.areaId : undefined),
    get: async (id) => store.state.students.find((s) => s.id === id),
    add: async ({ guardianId, ...draft }) => {
      const guardian = isMe(guardianId) ? store.state.guardians.find((g) => g.id === guardianId) : undefined;
      if (!guardian) return err("not_found");
      const checked = validateChild(draft);
      if (!checked.ok) return checked;
      const child: Student = { id: store.newId("s"), guardianId, guardianPhone: guardian.phone, ...checked.value };
      store.update((s) => ({ ...s, students: [...s.students, child] }));
      return ok(child);
    },
    update: async ({ id, guardianId, ...draft }) => {
      const child = mine({ id, guardianId });
      if (!child) return err("not_found");
      const checked = validateChild(draft);
      return checked.ok ? save({ ...child, ...checked.value }) : checked;
    },
    archiveCheck: async (input) => {
      const child = mine(input);
      return child ? archiveCheck(child) : err("not_found");
    },
    archive: async (input) => {
      const child = mine(input);
      if (!child) return err("not_found");
      // A student's own account is theirs to keep; the guardian can't hide it.
      if (child.phone) return err("own_account");
      const allowed = await archiveCheck(child);
      return allowed.ok ? save({ ...child, archived: true }) : allowed;
    },
    restore: async (input) => {
      const child = mine(input);
      return child ? save({ ...child, archived: false }) : err("not_found");
    },
  };
}
