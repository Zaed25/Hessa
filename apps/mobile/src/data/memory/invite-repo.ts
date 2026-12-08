import { canJoin, err, fitsOffering, normalizeSyrianMobile, ok, validateNewStudent } from "@hessa/domain";
import type { InviteRepository } from "../repositories";
import type { Invite, Student } from "../types";
import type { MemoryStore } from "./store";

/** Short, readable link code; the server will make these unguessable. */
const codeFor = (n: number) => `h${(n * 7919 + 1000).toString(36)}`;

export function inviteRepo(store: MemoryStore): InviteRepository {
  const find = (code: string) => store.state.invites.find((i) => i.code === code);
  return {
    add: async (input) => {
      const offering = store.state.offerings.find((o) => o.id === input.offeringId && o.teacherId === input.teacherId);
      if (!offering) return err("not_found");
      if (offering.paused) return err("offering_paused");
      const checked = validateNewStudent(input);
      if (!checked.ok) return checked;
      const fits = fitsOffering({ gradeId: checked.value.gradeId, mode: input.mode, offered: offering });
      if (!fits.ok) return fits;
      const teacher = store.state.teachers.find((t) => t.id === input.teacherId);
      const studentId = store.newId("s");
      // No guardian yet: the child belongs to nobody's account until the guardian confirms.
      const student: Student = {
        id: studentId, guardianId: "", guardianPhone: checked.value.guardianPhone, name: checked.value.name,
        gradeId: checked.value.gradeId, areaId: teacher?.homeAreaId ?? "", notes: input.notes?.trim() || undefined,
      };
      const invite: Invite = {
        code: codeFor(store.state.nextId), teacherId: input.teacherId, studentId, offeringId: input.offeringId, mode: input.mode,
        guardianPhone: checked.value.guardianPhone, createdAt: store.state.now,
      };
      store.update((s) => ({ ...s, students: [...s.students, student], invites: [...s.invites, invite] }));
      return ok(invite);
    },
    forTeacher: async (teacherId) => store.state.invites.filter((i) => i.teacherId === teacherId),
    open: async (code) => {
      const invite = find(code);
      const student = store.state.students.find((s) => s.id === invite?.studentId);
      const teacher = store.state.teachers.find((t) => t.id === invite?.teacherId);
      return invite && student && teacher ? { invite, student, teacher } : undefined;
    },
    join: async ({ code, guardianId }) => {
      const invite = find(code);
      const guardian = store.state.guardians.find((g) => g.id === guardianId);
      if (!invite || !guardian) return err("not_found");
      const allowed = canJoin({ invitePhone: invite.guardianPhone, guardianPhone: guardian.phone, joined: invite.joinedAt !== undefined });
      if (!allowed.ok) return allowed;
      store.update((s) => ({
        ...s,
        students: s.students.map((st) => (st.id === invite.studentId ? { ...st, guardianId, areaId: st.areaId || guardian.areaId } : st)),
        invites: s.invites.map((i) => (i.code === code ? { ...i, joinedAt: s.now } : i)),
      }));
      const student = store.state.students.find((s) => s.id === invite.studentId);
      return student ? ok(student) : err("not_found");
    },
    waitingFor: async (guardianId) => {
      const guardian = store.state.guardians.find((g) => g.id === guardianId);
      const mine = guardian ? normalizeSyrianMobile(guardian.phone) : undefined;
      const sameNumber = (phone: string) => { const n = normalizeSyrianMobile(phone); return !!mine?.ok && n.ok && n.value === mine.value; };
      const open = store.state.invites.filter((i) => i.joinedAt === undefined && sameNumber(i.guardianPhone));
      return open.map((invite) => ({
        invite,
        childName: store.state.students.find((s) => s.id === invite.studentId)?.name ?? "",
        teacherName: store.state.teachers.find((t) => t.id === invite.teacherId)?.name ?? "",
      }));
    },
    pending: async () => store.state.invites.filter((i) => i.joinedAt === undefined),
  };
}
