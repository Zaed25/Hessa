import { FREE_TIER_ACTIVE_PLAN_LIMIT } from "./limits";

/**
 * T13 الباقة (PRD H-P3, §19.8 item 8): what the teacher's tier allows and where they stand.
 * No prices or upgrade inside the app; the page says "اتصل فينا".
 */
export interface TierStatus {
  tier: "free" | "pro";
  /** Students on an active weekly plan now; trials never count. */
  used: number;
  /** undefined means no limit. */
  limit?: number;
  /** One student or fewer left before new plans stop (nothing already running stops). */
  nearLimit: boolean;
  atLimit: boolean;
}

export function tierStatus(input: { tier: "free" | "pro"; activePlanStudents: number }): TierStatus {
  if (input.tier === "pro") return { tier: "pro", used: input.activePlanStudents, nearLimit: false, atLimit: false };
  const limit = FREE_TIER_ACTIVE_PLAN_LIMIT;
  return {
    tier: "free",
    used: input.activePlanStudents,
    limit,
    nearLimit: input.activePlanStudents === limit - 1,
    atLimit: input.activePlanStudents >= limit,
  };
}
