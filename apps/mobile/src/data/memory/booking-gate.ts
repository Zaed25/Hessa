import {
  ageBandOf,
  canStudentBook,
  needsGuardianApproval,
  ok,
  toLocal,
  type BookingActor,
  type LessonMode,
  type Result,
  type StudentError,
} from "@hessa/domain";
import type { Student } from "../types";
import type { MemoryStore } from "./store";

/**
 * The platform's student rules for a student booking for themself (PRD §20): a minor may need
 * a linked guardian first, and a home visit may wait for the guardian's yes. A guardian passes.
 */
export function studentGate(store: MemoryStore, input: { actor: BookingActor; child: Student; mode: LessonMode }): Result<{ awaitGuardian: boolean }, StudentError> {
  if (input.actor.role !== "student") return ok({ awaitGuardian: false });
  const band = ageBandOf({ birthDate: input.child.birthDate, today: toLocal(store.state.now).date });
  if (!band.ok) return band;
  const student = { ageBand: band.value, guardianId: input.child.guardianId };
  const policy = store.state.policy;
  const allowed = canStudentBook({ student, policy });
  if (!allowed.ok) return allowed;
  return ok({ awaitGuardian: needsGuardianApproval({ student, mode: input.mode, policy, bookedBy: "student" }) });
}
