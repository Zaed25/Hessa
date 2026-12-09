import { accountsForPhone, DEFAULT_CANCELLATION_POLICY, err, normalizeCode, normalizeLoginPhone, ok, toLocal, validateNewAccount, type Account, type CheckedAccount } from "@hessa/domain";
import type { AuthRepository } from "../repositories";
import type { Guardian, Session, Student, Teacher } from "../types";
import type { MemoryStore, State } from "./store";

/*
 * TODO(backend): the server sends the SMS, checks the code, rate-limits tries per number,
 * and returns a session token. Here any six digits pass and nothing is remembered on reload.
 */

const accountsOf = (state: State): Account[] => [
  ...state.guardians.map((g) => ({ role: "guardian" as const, id: g.id, name: g.name, phone: g.phone })),
  ...state.teachers.map((t) => ({ role: "teacher" as const, id: t.id, name: t.name, phone: t.phone })),
  ...state.students.flatMap((s) => (s.phone ? [{ role: "student" as const, id: s.id, name: s.name, phone: s.phone }] : [])),
].filter((a) => !state.deletedAccounts.includes(a.id));

const sessionOf = (a: Account): Session => ({ role: a.role, userId: a.id });

/** A new teacher starts hidden from search: no subjects or hours until setup. */
function newTeacher(input: { id: string; name: string; phone: string; gender: Teacher["gender"] }): Teacher {
  return {
    ...input, bio: "", yearsExp: 0, verifiedIdentity: false, verifiedDegree: false, homeAreaId: "", serviceAreaIds: [],
    schedule: { windows: [], exceptions: [], gapMin: 15 }, policy: DEFAULT_CANCELLATION_POLICY, tier: "free", ratingSum: 0, ratingCount: 0,
  };
}

/**
 * A student with their own account (PRD §20). No guardian yet; an adult is their own contact,
 * a minor's number is never shown, so the teacher's contact waits for a linked guardian.
 */
function newStudent(input: { id: string; phone: string; account: CheckedAccount }): Student {
  const { account } = input;
  return {
    id: input.id, guardianId: "", guardianPhone: account.ageBand === "adult" ? input.phone : "", phone: input.phone,
    name: account.name, gradeId: account.gradeId ?? "", areaId: account.areaId ?? "", birthDate: account.birthDate,
  };
}

export function authRepo(store: MemoryStore): AuthRepository {
  const signInAs = (session: Session) => store.update((s) => ({ ...s, session }));
  return {
    requestCode: async (phone) => normalizeLoginPhone(phone),
    verify: async ({ phone, code }) => {
      const number = normalizeLoginPhone(phone);
      if (!number.ok) return number;
      const checked = normalizeCode(code);
      if (!checked.ok) return checked;
      return ok(accountsForPhone(number.value, accountsOf(store.state)));
    },
    signIn: async ({ phone, accountId }) => {
      const account = accountsForPhone(phone, accountsOf(store.state)).find((a) => a.id === accountId);
      if (!account) return err("not_found");
      signInAs(sessionOf(account));
      return ok(sessionOf(account));
    },
    signUp: async (input) => {
      const number = normalizeLoginPhone(input.phone);
      if (!number.ok) return number;
      const checked = validateNewAccount({ ...input, existing: accountsForPhone(number.value, accountsOf(store.state)), today: toLocal(store.state.now).date });
      if (!checked.ok) return checked;
      const { name, areaId, gender } = checked.value;
      const id = store.newId(input.role === "teacher" ? "t" : input.role === "student" ? "s" : "g");
      if (input.role === "student") {
        const student = newStudent({ id, phone: number.value, account: checked.value });
        store.update((s) => ({ ...s, students: [...s.students, student] }));
      } else if (input.role === "teacher") {
        const teacher = newTeacher({ id, name, phone: number.value, gender: gender ?? "male" });
        store.update((s) => ({ ...s, teachers: [...s.teachers, teacher] }));
      } else {
        const guardian: Guardian = { id, name, areaId: areaId ?? "", phone: number.value };
        store.update((s) => ({ ...s, guardians: [...s.guardians, guardian] }));
      }
      const session: Session = { role: input.role, userId: id };
      signInAs(session);
      return ok(session);
    },
    signOut: () => store.update((s) => ({ ...s, session: null })),
  };
}
