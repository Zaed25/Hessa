/** Free tier: up to 3 students on an active weekly plan. Trials never count (PRD 17.3). */
export const FREE_TIER_ACTIVE_PLAN_LIMIT = 3;

export function isAtFreeLimit(input: { tier: "free" | "pro"; activePlanStudents: number }): boolean {
  return input.tier === "free" && input.activePlanStudents >= FREE_TIER_ACTIVE_PLAN_LIMIT;
}
