/*
 * "موادي وأسعاري" (T9, PRD §16.11). Editing or pausing a subject never touches what is
 * already agreed: plans carry on at their own price unless the teacher changes them too,
 * which goes through the plan price change (PRD §19.3) and tells each family.
 */

export interface OfferingImpact {
  /** Plans on this subject that are running, paused or waiting for the family. */
  plans: number;
  /** Trial requests still waiting for an answer. */
  openRequests: number;
}

const PLAN_LIVE = new Set(["offered", "active", "paused"]);
const REQUEST_OPEN = new Set(["pending", "countered"]);

/** Shown before a pause or a price change: what stays as it is. */
export function offeringImpact(input: {
  offeringId: string;
  plans: { offeringId: string; status: string }[];
  requests: { offeringId: string; status: string }[];
}): OfferingImpact {
  const mine = <T extends { offeringId: string }>(items: T[]) => items.filter((i) => i.offeringId === input.offeringId);
  return {
    plans: mine(input.plans).filter((p) => PLAN_LIVE.has(p.status)).length,
    openRequests: mine(input.requests).filter((r) => REQUEST_OPEN.has(r.status)).length,
  };
}

/** Plans whose price can follow a new subject price: running or paused, not ones still being offered. */
export const plansToReprice = <T extends { offeringId: string; status: string }>(offeringId: string, plans: T[]): T[] =>
  plans.filter((p) => p.offeringId === offeringId && (p.status === "active" || p.status === "paused"));
