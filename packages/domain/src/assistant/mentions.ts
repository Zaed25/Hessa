import { normalizeArabic } from "./normalize";
import type { RosterEntry } from "./types";

export type MentionMatch =
  | { kind: "one"; id: string }
  | { kind: "many"; ids: string[] }
  | { kind: "none" };

/** "أحمد" matches "أحمد خالد"; "أحمد خ" narrows to it; the order of the words said is kept. */
function matches(said: string[], name: string[]): boolean {
  return said.length <= name.length && said.every((w, i) => (i === said.length - 1 ? (name[i] ?? "").startsWith(w) : name[i] === w));
}

/**
 * Which of the teacher's students the teacher meant. Resolved here, on the teacher's own list,
 * so the roster never reaches the language model (docs/ai-plan.md, dimension 7).
 * An exact full-name match wins over prefixes ("سامي" over "سامية").
 */
export function resolveMention(said: string, roster: RosterEntry[]): MentionMatch {
  const match = byWords(said, roster);
  // "وسامر" is "and Samer" ... unless a student is really called وائل or وسام: those win above.
  const stripped = normalizeArabic(said);
  if (match.kind === "none" && stripped.length > 3 && stripped.startsWith("و")) return byWords(stripped.slice(1), roster);
  return match;
}

function byWords(said: string, roster: RosterEntry[]): MentionMatch {
  const words = normalizeArabic(said).split(" ").filter(Boolean);
  if (words.length === 0) return { kind: "none" };
  const named = roster.map((r) => ({ id: r.id, words: normalizeArabic(r.name).split(" ") }));
  const exact = named.filter((r) => r.words.slice(0, words.length).join(" ") === words.join(" "));
  const hits = exact.length > 0 ? exact : named.filter((r) => matches(words, r.words));
  const [only] = hits;
  if (hits.length === 1 && only) return { kind: "one", id: only.id };
  if (hits.length > 1) return { kind: "many", ids: hits.map((h) => h.id) };
  return { kind: "none" };
}
