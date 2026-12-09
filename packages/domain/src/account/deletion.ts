import type { Plan } from "../plan/types";
import type { AgeBand } from "../student/policy";

type PlanStatus = Plan["status"];

export interface OpenBalance {
  teacherId: string;
  studentId: string;
  /** Positive: the family still owes the teacher. Negative: the teacher holds credit. */
  balance: number;
}

export interface DeletionImpact {
  /** Running plans (active or paused) that end with the account (PRD §16.11). */
  plansToEnd: number;
  /** Offers still waiting for an answer; they are declined. */
  offersToDecline: number;
  /** Every teacher pair whose balance is not zero. The ledger itself stays as it is. */
  openBalances: OpenBalance[];
  /** A guardian's children with no account of their own: archived (PRD §21). */
  childrenArchived: number;
  /** A guardian's linked students with their own account: unlinked, account kept (PRD §21). */
  studentsUnlinked: number;
}

/**
 * What deleting a family or student account changes, shown before they confirm (PRD §16.11).
 * Deleting is always allowed; open balances are a warning, not a block, because the ledger
 * stays with the teacher and never changes.
 */
export function deletionImpact(input: { plans: { status: PlanStatus }[]; balances: OpenBalance[]; children?: { phone?: string }[] }): DeletionImpact {
  const children = input.children ?? [];
  return {
    childrenArchived: children.filter((c) => !c.phone).length,
    studentsUnlinked: children.filter((c) => !!c.phone).length,
    plansToEnd: input.plans.filter((p) => p.status === "active" || p.status === "paused").length,
    offersToDecline: input.plans.filter((p) => p.status === "offered").length,
    openBalances: input.balances.filter((b) => b.balance !== 0),
  };
}

export const isQuietDeletion = (impact: DeletionImpact) =>
  impact.plansToEnd === 0 && impact.offersToDecline === 0 && impact.openBalances.length === 0 && impact.childrenArchived === 0 && impact.studentsUnlinked === 0;

interface ChildRecord {
  guardianId: string;
  guardianPhone: string;
  /** Set when the student has an account of their own (PRD §20). */
  phone?: string;
  archived?: boolean;
}

/**
 * What happens to a child when their guardian deletes the account (round 5a, PRD §21).
 * - No account of their own: archived, like G2's "أرشف". Notes and the ledger stay.
 * - Their own account: unlinked, so they are exactly like a student who never linked.
 *   The platform setting (§20) then applies: by default a minor must link a guardian
 *   again before booking, and the teacher gets no number until then.
 */
export function detachFromDeletedGuardian<T extends ChildRecord>(child: T, ageBand: AgeBand | undefined): T {
  if (!child.phone) return { ...child, archived: true };
  return { ...child, guardianId: "", guardianPhone: ageBand === "adult" ? child.phone : "" };
}
