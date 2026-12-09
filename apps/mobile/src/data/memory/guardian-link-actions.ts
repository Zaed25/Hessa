import { ageBandOf, canJoin, err, normalizeSyrianMobile, ok, toLocal } from "@hessa/domain";
import type { StudentRepository } from "../repositories";
import type { GuardianLink, Student } from "../types";
import type { MemoryStore } from "./store";

type Actions = Pick<StudentRepository, "mine" | "me" | "requestGuardian" | "linksWaiting" | "acceptLink">;

const codeFor = (n: number) => `p${(n * 6007 + 3000).toString(36)}`;

/*
 * PRD §20: a student with their own account links a guardian by number; the guardian confirms
 * on ولادي and from then on sees everything. TODO(backend): the server sends the link by SMS.
 */
export function guardianLinkActions(store: MemoryStore): Actions {
  const session = () => store.state.session;
  const today = () => toLocal(store.state.now).date;
  const self = (): Student | undefined => {
    const s = session();
    return s?.role === "student" ? store.state.students.find((x) => x.id === s.userId) : undefined;
  };
  const openLinkOf = (studentId: string) => store.state.guardianLinks.find((l) => l.studentId === studentId && l.joinedAt === undefined);
  const guardianOf = (id: string) => store.state.guardians.find((g) => g.id === id);
  const signedInGuardian = (id: string) => (session()?.role === "guardian" && session()?.userId === id ? guardianOf(id) : undefined);
  /** A minor's teacher calls the guardian (the minor's number is never shown); an adult stays their own contact. */
  const contactAfterLink = (student: Student, guardianPhone: string) => {
    const band = ageBandOf({ birthDate: student.birthDate, today: today() });
    return band.ok && band.value === "adult" ? student.guardianPhone : guardianPhone;
  };
  return {
    mine: async () => {
      const s = session();
      if (s?.role === "student") return store.state.students.filter((x) => x.id === s.userId && !x.archived);
      if (s?.role === "guardian") return store.state.students.filter((x) => x.guardianId === s.userId && !x.archived);
      return [];
    },
    me: async () => {
      const student = self();
      if (!student) return undefined;
      const band = ageBandOf({ birthDate: student.birthDate, today: today() });
      return { student, ageBand: band.ok ? band.value : "minor", guardian: guardianOf(student.guardianId), waiting: openLinkOf(student.id), policy: store.state.policy };
    },
    requestGuardian: async ({ guardianPhone }) => {
      const student = self();
      if (!student) return err("not_found");
      if (student.guardianId) return err("already_joined");
      const phone = normalizeSyrianMobile(guardianPhone);
      if (!phone.ok) return phone;
      const mine = student.phone ? normalizeSyrianMobile(student.phone) : undefined;
      if (mine?.ok && mine.value === phone.value) return err("own_number");
      const link: GuardianLink = { code: codeFor(store.state.nextId), studentId: student.id, guardianPhone: phone.value, createdAt: store.state.now };
      // A new number replaces a link that was never confirmed.
      store.update((s) => ({ ...s, nextId: s.nextId + 1, guardianLinks: [...s.guardianLinks.filter((l) => l.studentId !== student.id || l.joinedAt !== undefined), link] }));
      return ok(link);
    },
    linksWaiting: async (guardianId) => {
      const guardian = signedInGuardian(guardianId);
      if (!guardian) return [];
      const open = store.state.guardianLinks.filter((l) => l.joinedAt === undefined && canJoin({ invitePhone: l.guardianPhone, guardianPhone: guardian.phone, joined: false }).ok);
      return open.flatMap((link) => {
        const student = store.state.students.find((s) => s.id === link.studentId);
        return student ? [{ link, studentName: student.name }] : [];
      });
    },
    acceptLink: async ({ code, guardianId }) => {
      const guardian = signedInGuardian(guardianId);
      const link = store.state.guardianLinks.find((l) => l.code === code);
      const student = store.state.students.find((s) => s.id === link?.studentId);
      if (!guardian || !link || !student) return err("not_found");
      const allowed = canJoin({ invitePhone: link.guardianPhone, guardianPhone: guardian.phone, joined: link.joinedAt !== undefined || !!student.guardianId });
      if (!allowed.ok) return allowed;
      const saved: Student = { ...student, guardianId, guardianPhone: contactAfterLink(student, guardian.phone) };
      store.update((s) => ({
        ...s,
        students: s.students.map((st) => (st.id === saved.id ? saved : st)),
        guardianLinks: s.guardianLinks.map((l) => (l.code === code ? { ...l, joinedAt: s.now } : l)),
      }));
      return ok(saved);
    },
  };
}
