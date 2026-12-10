import { normalizeArabic, parseSpokenAmount, type SearchIntent, type TeacherIntent } from "@hessa/domain";

/*
 * The mockup's stand-in for the language model (docs/ai-plan.md): a few patterns for the
 * sentences teachers and families actually say. It only produces intents, exactly like the
 * model will; everything after it is the real rules. Not meant to grow: the real model
 * replaces it, scored on TEACHER_PHRASES.
 */

const AMOUNT_EXTRA = new Set(["و", "نص", "ونص", "نصف", "ونصف", "قديم", "قديمه", "ليره", "ل.س"]);

/** The amount said at the start of `rest`, up to the first word that is not part of it. */
function amountAt(rest: string): string {
  const kept: string[] = [];
  for (const raw of rest.split(/[\s،,]+/).filter(Boolean)) {
    const t = normalizeArabic(raw);
    if (!(AMOUNT_EXTRA.has(t) || /\d|[٠-٩]/.test(t) || parseSpokenAmount(t) > 0)) break;
    kept.push(raw);
  }
  return kept.join(" ");
}

/** A leading «و» stays: the rules read it as «and» only when no student is called وائل or وسام. */
const stripAnd = (name: string) => name;
/** Words that sit where a name could, but are never one ("اليوم غاب سامر"). */
const NOT_NAMES = new Set(["اليوم", "امبارح", "مبارح", "البارحة", "أمس", "امس", "هلق", "الآن", "الان", "كمان", "أيضاً", "ايضا"]);
const VERB_AFTER = "(?=[\\s،,.:]|$)(?!\\s+(?:دفع|دفعت|دفعوا|غاب|غابت))";
const NAME = "([^\\s،,.:]+)";

const ABSENT = new RegExp(`${NAME}\\s+(?:غاب|غابت|ما\\s?[اإأ]جا|ما\\s?[اإأ]جت|لم\\s+يحضر|لم\\s+تحضر)`, "g");
const ABSENT_FIRST = new RegExp(`(?:غياب|غاب|غابت)\\s+${NAME}${VERB_AFTER}`, "g");
const DONE = new RegExp(`(?:خلصت|خلّصت|انتهت|أنهيت|انهيت)\\s+(?:حصة|حصّة|مع)\\s+${NAME}`, "g");
const PAID = new RegExp(`(?:أهل\\s+)?${NAME}\\s+(?:دفع|دفعت|دفعوا)\\s+`, "g");
const RECEIVED = new RegExp(`قبضت\\s+من\\s+(?:أهل\\s+)?${NAME}\\s+`, "g");
const NOTE_VERB = /(?:أخدنا|أخذنا|اخدنا|اخذنا|راجعنا|درسنا|شرحنا)\s+/;
const HOMEWORK = /\s*،?\s*(?:و)?(?:الواجب|الوظيفة|وظيفة)\s*:?\s*/;
const NOTE_FOR = new RegExp(`(?:ملاحظة\\s+ل|مع\\s+)${NAME}`);

const RECEIVED_AMOUNT = new RegExp(`قبضت\\s+(.+?)\\s+من\\s+(?:أهل\\s+)?${NAME}`, "g");

function payments(text: string): TeacherIntent[] {
  const out: TeacherIntent[] = [];
  for (const m of text.matchAll(RECEIVED_AMOUNT)) {
    const amountText = m[1] ? amountAt(m[1]) : "";
    if (m[2] && amountText) out.push({ kind: "payment", who: { name: stripAnd(m[2]) }, amountText });
  }
  for (const re of [PAID, RECEIVED]) {
    for (const m of text.matchAll(re)) {
      const amountText = amountAt(text.slice((m.index ?? 0) + m[0].length));
      if (m[1] && amountText) out.push({ kind: "payment", who: { name: stripAnd(m[1]) }, amountText });
    }
  }
  return out;
}

function note(text: string): TeacherIntent | undefined {
  const verb = NOTE_VERB.exec(text);
  if (!verb) return undefined;
  const after = text.slice(verb.index);
  const [covered = "", homework] = after.split(HOMEWORK);
  const who = NOTE_FOR.exec(text)?.[1];
  const clean = (s: string) => s.replace(/[،,.]\s*$/, "").trim();
  return { kind: "note", covered: clean(covered.replace(/^(?:أخدنا|أخذنا|اخدنا|اخذنا)\s+/, "")), ...(homework ? { homework: clean(homework) } : {}), ...(who ? { who: { name: stripAnd(who) } } : {}) };
}

type Found = { at: number; intent: TeacherIntent };

function attendance(t: string): Found[] {
  const at = (re: RegExp, outcome: "done" | "student_absent"): Found[] =>
    [...t.matchAll(re)].flatMap((m) => (m[1] ? [{ at: m.index ?? 0, intent: { kind: "attendance" as const, who: { name: stripAnd(m[1]) }, outcome } }] : []));
  const all = [...at(DONE, "done"), ...at(ABSENT, "student_absent"), ...at(ABSENT_FIRST, "student_absent")];
  const seen = new Set<string>();
  return all.filter((f) => {
    const key = f.intent.kind === "attendance" ? `${f.intent.outcome}:${f.intent.who.name}` : "";
    if (f.intent.kind !== "attendance" || NOT_NAMES.has(f.intent.who.name) || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** A teacher's sentence → intents, in the order said. Empty means not understood. */
export function parseTeacherSentence(text: string): TeacherIntent[] {
  const t = text.trim();
  if (/شو\s+عندي|جدولي|جدول\s+اليوم|ماذا\s+لدي/.test(t)) return [{ kind: "show_day" }];
  const found = attendance(t);
  for (const p of payments(t)) found.push({ at: p.kind === "payment" ? t.indexOf(p.who.name) : 0, intent: p });
  const n = note(t);
  if (n) found.push({ at: NOTE_VERB.exec(t)?.index ?? t.length, intent: n });
  return found.sort((a, b) => a.at - b.at).map((f) => f.intent);
}

const SUBJECT = /(رياضيات|رياضة|الرياضيات|فيزياء|فيزيا|الفيزياء|إنكليزي|انكليزي|إنجليزي|انجليزي|الإنكليزي|الانجليزي)/;
const PRICE = /(?:أرخص\s+من|اقل\s+من|أقل\s+من|حتى|بحدود|لا\s+يزيد\s+عن|ما\s+بيزيد\s+عن|بـ?)\s+(\S+(?:\s+و\S+)?)/;

function modesOf(t: string): SearchIntent["modes"] {
  if (/أونلاين|اونلاين|عن\s+بعد/.test(t)) return ["online"];
  if (/بالبيت|في\s+البيت|عندنا/.test(t)) return ["student_home"];
  if (/عند\s+الأستاذ|عنده|عندو/.test(t)) return ["teacher_home"];
  return undefined;
}

/** Every word may be a child's name; "لسلمى" also tries "سلمى". The rules keep the one that matches. */
function childHints(t: string): string[] {
  return t.split(/[\s،,]+/).filter((w) => w.length > 2).flatMap((w) => (w.startsWith("ل") ? [w.slice(1), w] : [w]));
}

/** A known subject, or the word after "أستاذ" so an unknown one ("كيمياء") can be named back. */
/** Words after "أستاذ" that are filters, not a subject ("أستاذ أونلاين", "أستاذة موثقة"). */
const NOT_SUBJECT = /^(?:أونلاين|اونلاين|موثق|موثقة|موثّق|موثّقة|بالبيت|عندنا|عنده|عندو|حتى|أرخص|اقل|أقل|بحدود|جيد|منيح|شاطر|ممتاز)$/;

function subjectOf(t: string): string | undefined {
  const known = SUBJECT.exec(t)?.[1];
  if (known) return known.replace(/^ال/, "");
  const word = /(?:أستاذة?|آنسة|مدرّسة?|معلمة?)\s+([^\s،,]{3,})/.exec(t)?.[1];
  // "أستاذ لسلمى" names a child, and digits are a price: neither is a subject.
  if (!word || word.startsWith("ل") || NOT_SUBJECT.test(word) || /\d|[٠-٩]/.test(word)) return undefined;
  return word.replace(/^ال/, "");
}

function priceOf(t: string): string | undefined {
  const said = PRICE.exec(t)?.[1];
  return said && parseSpokenAmount(said) > 0 ? said : undefined;
}

/** A family's request → search intent. Undefined means no filter was said. */
export function parseSearchSentence(text: string): SearchIntent | undefined {
  const t = text.trim();
  const subject = subjectOf(t);
  const price = priceOf(t);
  const modes = modesOf(t);
  const said: SearchIntent = {
    ...(subject ? { subject } : {}),
    ...(/أستاذة|آنسة|انسة|مدرّسة|معلمة/.test(t) ? { gender: "female" as const } : {}),
    ...(modes ? { modes } : {}),
    ...(price ? { maxPriceText: price } : {}),
    ...(/موثّق|موثق/.test(t) ? { verifiedOnly: true } : {}),
  };
  return Object.keys(said).length > 0 ? { ...said, childHints: childHints(t) } : undefined;
}
