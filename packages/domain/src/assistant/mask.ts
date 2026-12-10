import { normalizeArabic } from "./normalize";
import type { SearchIntent } from "./search";
import type { RosterEntry, TeacherIntent } from "./types";

/**
 * The sentence as it may leave the phone: every name of the user's own students or children is
 * a token ("S1"), so no minor's name reaches the AI provider (PRD §22.3). `names` stays on the
 * phone and turns the tokens back into what was said.
 * Privacy wins over parsing: a name is masked inside quotes, with attached letters («وبسلمى»)
 * and with a pronoun ending («سلماها»), and last names alone are masked too. A name that is on
 * no list (a typo, a stranger) cannot be recognised and stays as typed.
 */
export interface MaskedText {
  text: string;
  names: Record<string, string>;
}

/** Words spelled with «ى» that fold into a name («على» → «علي»): never a name as written. */
const NEVER_NAMES = new Set(["على", "الى", "حتى", "متى", "لدى"]);
const PREFIX = "(?:[وفبلك]{1,2})?";
const SUFFIX = "(?:هما|هم|هن|ها|ه|كم|ك|نا|ي)?";
const EDGE_BEFORE = "(?<![\\p{L}\\p{N}])";
const EDGE_AFTER = "(?![\\p{L}\\p{N}])";

/** The text folded for matching, with each folded character's index in the original. */
function fold(text: string): { folded: string; at: number[] } {
  let folded = "";
  const at: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const c = text[i] ?? "";
    for (const f of /\s/.test(c) ? " " : normalizeArabic(c)) {
      folded += f;
      at.push(i);
    }
  }
  return { folded, at };
}

/** Each full name, each first+middle run, and each single name word, longest first. */
function candidates(people: RosterEntry[]): string[][] {
  const all = new Map<string, string[]>();
  for (const p of people) {
    const words = normalizeArabic(p.name).split(" ").filter((w) => w.length >= 2);
    for (let n = words.length; n >= 1; n--) all.set(words.slice(0, n).join(" "), words.slice(0, n));
    for (const w of words) all.set(w, [w]);
  }
  return [...all.values()].sort((a, b) => b.join(" ").length - a.join(" ").length);
}

type Span = { from: number; to: number };

const escape = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const bare = (w: string) => w.replace(/[ً-ٰٟـ]/g, "").replace(/[أإآ]/g, "ا");

/** One match on the folded text, as a span of the original, or nothing for «على». */
function spanOf(m: RegExpMatchArray, text: string, at: number[]): Span | undefined {
  const start = (m.index ?? 0) + (m[1]?.length ?? 0);
  const end = start + (m[2]?.length ?? 0);
  const span = { from: at[start] ?? 0, to: (at[end - 1] ?? 0) + 1 };
  const whole = m[0] === m[2];
  return whole && NEVER_NAMES.has(bare(text.slice(span.from, span.to))) ? undefined : span;
}

function spansOf(text: string, people: RosterEntry[]): Span[] {
  const { folded, at } = fold(text);
  const taken: Span[] = [];
  const free = (s: Span) => taken.every((t) => s.to <= t.from || s.from >= t.to);
  for (const words of candidates(people)) {
    const re = new RegExp(`${EDGE_BEFORE}(${PREFIX})(${words.map(escape).join(" +")})${SUFFIX}${EDGE_AFTER}`, "gu");
    for (const m of folded.matchAll(re)) {
      const span = spanOf(m, text, at);
      if (span && free(span)) taken.push(span);
    }
  }
  return taken.sort((a, b) => a.from - b.from);
}

/** A token letter the user did not type ("S1" written by hand must never turn into a name). */
function tokenLetter(text: string): string {
  return ["S", "Q", "X", "Z"].find((l) => !new RegExp(`${l}\\d`, "i").test(text)) ?? "S";
}

export function maskNames(text: string, people: RosterEntry[]): MaskedText {
  const letter = tokenLetter(text);
  const names: Record<string, string> = {};
  const tokenFor = (said: string) => {
    const key = normalizeArabic(said);
    const known = Object.entries(names).find(([, v]) => normalizeArabic(v) === key)?.[0];
    if (known) return known;
    const token = `${letter}${Object.keys(names).length + 1}`;
    names[token] = said;
    return token;
  };
  let out = "";
  let from = 0;
  for (const s of spansOf(text, people)) {
    out += text.slice(from, s.from) + tokenFor(text.slice(s.from, s.to).replace(/\s+/g, " "));
    from = s.to;
  }
  return { text: out + text.slice(from), names };
}

/** Puts the said names back into any text the parser returned; only whole tokens match. */
export function unmaskText(text: string, names: Record<string, string>): string {
  const keys = Object.keys(names).sort((a, b) => b.length - a.length);
  if (keys.length === 0) return text;
  return text.replace(new RegExp(`(?<![A-Za-z0-9])(${keys.join("|")})(?![0-9])`, "g"), (t) => names[t] ?? t);
}

export function unmaskTeacherIntents(intents: TeacherIntent[], names: Record<string, string>): TeacherIntent[] {
  const back = (s: string) => unmaskText(s, names);
  return intents.map((i): TeacherIntent => {
    switch (i.kind) {
      case "attendance":
      case "payment":
        return { ...i, who: { ...i.who, name: back(i.who.name) } };
      case "note":
        return {
          ...i, covered: back(i.covered),
          ...(i.homework !== undefined ? { homework: back(i.homework) } : {}),
          ...(i.who ? { who: { ...i.who, name: back(i.who.name) } } : {}),
        };
    }
  });
}

export function unmaskSearchIntent(intent: SearchIntent, names: Record<string, string>): SearchIntent {
  return {
    ...intent,
    ...(intent.subject ? { subject: unmaskText(intent.subject, names) } : {}),
    ...(intent.childHints ? { childHints: intent.childHints.map((h) => unmaskText(h, names)) } : {}),
  };
}
