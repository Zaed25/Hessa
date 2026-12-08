import type { Plan } from "../plan/types";
import type { TrialStatus } from "../trial/types";

/**
 * Phone numbers between a guardian and a teacher show once they have agreed on a lesson:
 * a confirmed first lesson, or a plan the family accepted (PRD §19.6, review §2).
 * Before that, the app carries the booking. A child's own number is never asked for.
 */
export function phonesShared(input: { trialStatuses: TrialStatus[]; planStatuses: Plan["status"][] }): boolean {
  const accepted: Plan["status"][] = ["active", "paused", "ended"];
  return input.trialStatuses.includes("confirmed") || input.planStatuses.some((s) => accepted.includes(s));
}

/** A number as dialled: digits and a leading "+" only, Arabic-Indic digits turned to ASCII. */
export function telUri(phone: string): string {
  const ascii = phone.replace(/[٠-٩۰-۹]/g, (d) => {
    const code = d.charCodeAt(0);
    return String(code - (code >= 0x06f0 ? 0x06f0 : 0x0660));
  });
  return `tel:${ascii.replace(/(?!^\+)[^\d]/g, "")}`;
}
