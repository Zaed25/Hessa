import { parseAmount } from "../shared/amount";
import { normalizeSyrianMobile } from "../invite/invite";
import { err, ok, type Result } from "../shared/result";

/*
 * Sign in with a mobile number and a one-time code (PRD H-F1, mockup G1). The server sends
 * the code by SMS and checks it; these rules only decide what the screens accept.
 */

export type LoginError = "phone_invalid" | "code_invalid" | "name_required" | "area_required" | "gender_required" | "adult_required";

export const LOGIN_RULES = { codeLength: 6 } as const;

/** Six digits, in Arabic, Persian or Latin digits, spaces ignored. */
export function normalizeCode(text: string): Result<string, LoginError> {
  const digits = [...text].map((c) => (/[٠-٩۰-۹]/.test(c) ? String(parseAmount(c)) : c)).join("").replace(/\s/g, "");
  return new RegExp(`^\\d{${LOGIN_RULES.codeLength}}$`).test(digits) ? ok(digits) : err("code_invalid");
}

export function normalizeLoginPhone(text: string): Result<string, LoginError> {
  const phone = normalizeSyrianMobile(text);
  return phone.ok ? phone : err("phone_invalid");
}

export type AccountRole = "guardian" | "teacher";

export interface Account {
  role: AccountRole;
  id: string;
  name: string;
  phone: string;
}

/** Every account already on this number: none means a new person, two means they pick. */
export function accountsForPhone(phone: string, accounts: Account[]): Account[] {
  return accounts.filter((a) => {
    const known = normalizeSyrianMobile(a.phone);
    return known.ok && known.value === phone;
  });
}

export interface NewAccount {
  role: AccountRole;
  name: string;
  /** Families pick their area so search starts near them; teachers set theirs in setup. */
  areaId?: string;
  /** Teachers only: shown as "أ." or "آنسة" and used by the search filter. */
  gender?: "male" | "female";
  /**
   * The person says they are 18 or older (PRD §19.5). Minors never get an account of their
   * own: a parent signs up and adds them, so nothing reaches a child that the parent can't see.
   */
  adult?: boolean;
}

/** Checked when a new person finishes signing up. A role can't be added twice on one number. */
export function validateNewAccount(input: NewAccount & { existing: Account[] }): Result<NewAccount, LoginError | "already_registered"> {
  const name = input.name.trim();
  if (!name) return err("name_required");
  if (input.role === "guardian" && !input.areaId) return err("area_required");
  if (input.role === "teacher" && !input.gender) return err("gender_required");
  if (input.adult !== true) return err("adult_required");
  if (input.existing.some((a) => a.role === input.role)) return err("already_registered");
  return ok(input.role === "teacher" ? { role: "teacher", name, gender: input.gender, adult: true } : { role: "guardian", name, areaId: input.areaId, adult: true });
}
