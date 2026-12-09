import { err, ok, type Result } from "../shared/result";

/**
 * What a family or student can switch off on "حسابي" (round 5a).
 * In-app notices always show; these choose which ones also reach the phone
 * once real push and WhatsApp exist (PRD §8).
 */
export const NOTICE_KINDS = ["requests", "lessons", "notes", "plans", "payments"] as const;
export type NoticeKind = (typeof NOTICE_KINDS)[number];
export type NoticePrefs = Record<NoticeKind, boolean>;

/** Everything on: a new account misses nothing until it chooses otherwise. */
export const DEFAULT_NOTICE_PREFS: NoticePrefs = { requests: true, lessons: true, notes: true, plans: true, payments: true };

export function toggleNotice(prefs: NoticePrefs, kind: NoticeKind): NoticePrefs {
  return { ...prefs, [kind]: !prefs[kind] };
}

/** The same rule as sign-up: a name is required, and spaces around it don't count. */
export function checkName(text: string): Result<string, "name_required"> {
  const name = text.trim().replace(/\s+/g, " ");
  return name ? ok(name) : err("name_required");
}
