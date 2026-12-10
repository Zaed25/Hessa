import type { SearchFilters } from "../search/filters";
import type { LessonMode } from "../search/match";
import { resolveMention } from "./mentions";
import { normalizeArabic } from "./normalize";
import { parseSpokenAmount } from "./spoken-amount";
import type { RosterEntry } from "./types";

/**
 * What a family asked for in words ("أستاذة فيزياء لسلمى، أونلاين، حتى ٤٥٠"). Like teacher
 * intents, the model only fills this in; names and subjects are matched here, locally.
 * Grade and area come from the chosen child, so they are never asked for (PRD H-F2).
 */
export interface SearchIntent {
  subject?: string;
  /** Words that may name one of the family's children ("سلمى" from "لسلمى"). */
  childHints?: string[];
  gender?: "male" | "female";
  modes?: LessonMode[];
  /** Spoken, read by parseSpokenAmount. */
  maxPriceText?: string;
  verifiedOnly?: boolean;
}

export interface ResolvedSearch {
  subjectId?: string;
  childId?: string;
  filters: SearchFilters;
  /** A subject was said but none of ours matches it. */
  unknownSubject?: string;
}

/** "فيزياء" and "فيزيا", "انكليزي" and "إنجليزي": the same subject however it is spelled. */
function subjectKey(text: string): string {
  return normalizeArabic(text).replace(/ء/g, "").replace(/[اه]$/, "").replace(/ج/g, "ك");
}

export function matchSubject(said: string, subjects: { id: string; name: string }[]): string | undefined {
  const key = subjectKey(said);
  if (key.length < 3) return undefined;
  return subjects.find((s) => {
    const name = subjectKey(s.name);
    return name.startsWith(key) || key.startsWith(name);
  })?.id;
}

function childOf(hints: string[] | undefined, children: RosterEntry[]): string | undefined {
  for (const hint of hints ?? []) {
    const m = resolveMention(hint, children);
    if (m.kind === "one") return m.id;
  }
  return undefined;
}

/** Turns the family's words into the same filters the screen's chips set; nothing is hidden. */
export function resolveSearchIntent(intent: SearchIntent, ctx: { subjects: { id: string; name: string }[]; children: RosterEntry[] }): ResolvedSearch {
  const subjectId = intent.subject ? matchSubject(intent.subject, ctx.subjects) : undefined;
  const maxPrice = intent.maxPriceText ? parseSpokenAmount(intent.maxPriceText) : 0;
  const filters: SearchFilters = {
    ...(intent.modes?.length ? { modes: intent.modes } : {}),
    ...(maxPrice > 0 ? { maxPrice } : {}),
    ...(intent.gender ? { gender: intent.gender } : {}),
    ...(intent.verifiedOnly ? { verifiedOnly: true } : {}),
  };
  return {
    subjectId,
    childId: childOf(intent.childHints, ctx.children),
    filters,
    ...(intent.subject && !subjectId ? { unknownSubject: intent.subject } : {}),
  };
}
