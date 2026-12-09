import { parseAmount } from "../shared/amount";
import { normalizeArabic } from "./normalize";

/*
 * Spoken amounts in Syrian Arabic and plain MSA, after normalizeArabic: "ستمية", "ألف ونص",
 * "تلات آلاف وخمسمية". Amounts are new pounds (PRD 19.1); "قديم" divides by 100.
 */
const UNITS: Record<string, number> = {
  واحد: 1, اثنين: 2, اتنين: 2, ثلاث: 3, تلات: 3, ثلاثه: 3, تلاته: 3, اربع: 4, اربعه: 4,
  خمس: 5, خمسه: 5, ست: 6, سته: 6, سبع: 7, سبعه: 7, ثمان: 8, تمن: 8, ثمانيه: 8, تمانيه: 8,
  تسع: 9, تسعه: 9, عشر: 10, عشره: 10,
  عشرين: 20, ثلاثين: 30, تلاتين: 30, اربعين: 40, خمسين: 50, ستين: 60, سبعين: 70,
  ثمانين: 80, تمانين: 80, تسعين: 90,
};

const HUNDREDS: Record<string, number> = {
  ميه: 100, مايه: 100, مئه: 100, ميتين: 200, متين: 200, مئتين: 200, مئتان: 200,
  تلتميه: 300, ثلاثميه: 300, ثلاثمئه: 300, اربعميه: 400, اربعمئه: 400,
  خمسميه: 500, خمسمئه: 500, ستميه: 600, ستمئه: 600, سبعميه: 700, سبعمئه: 700,
  تمنميه: 800, ثمانميه: 800, ثمانمئه: 800, تسعميه: 900, تسعمئه: 900,
};

const THOUSAND = new Set(["الف", "الاف", "تلاف", "الفين", "الفان"]);
const HALF = new Set(["نص", "نصف"]);
const OLD = new Set(["قديم", "قديمه"]);

interface Acc {
  total: number;
  /** The group being built before a "ألف" multiplies it. */
  group: number;
  /** The size of the last unit said, for "ونص" (half of it). */
  last: number;
  seen: boolean;
}

function word(acc: Acc, w: string): boolean {
  const unit = UNITS[w];
  if (unit !== undefined) return add(acc, unit, 1);
  const hundred = HUNDREDS[w];
  if (hundred !== undefined) return add(acc, hundred, 100);
  if (THOUSAND.has(w)) return thousand(acc, w);
  if (HALF.has(w) && acc.last > 0) return add(acc, acc.last / 2, 0);
  return false;
}

function add(acc: Acc, n: number, last: number): boolean {
  acc.group += n;
  if (last) acc.last = last;
  acc.seen = true;
  return true;
}

function thousand(acc: Acc, w: string): boolean {
  const times = w === "الفين" || w === "الفان" ? 2 : Math.max(acc.group, 1);
  acc.total += times * 1000;
  acc.group = 0;
  acc.last = 1000;
  acc.seen = true;
  return true;
}

/** "وخمسمية" → "خمسمية"; "و" alone is skipped. */
function tokens(text: string): string[] {
  return normalizeArabic(text)
    .split(/[\s،,]+/)
    .map((t) => (t.length > 2 && t.startsWith("و") && !(t in UNITS) ? t.slice(1) : t))
    .filter((t) => t && t !== "و");
}

/**
 * The whole amount in a spoken phrase, or 0 when there is none. Digits win when present
 * ("٦٠٠", "600 ليرة"). Words are summed in groups: "تلات آلاف وخمسمية" = 3500.
 */
export function parseSpokenAmount(text: string): number {
  const all = tokens(text);
  const old = all.some((t) => OLD.has(t));
  const fromDigits = parseAmount(text);
  const raw = fromDigits > 0 ? fromDigits : fromWords(all);
  return old ? Math.round(raw / 100) : raw;
}

function fromWords(all: string[]): number {
  const acc: Acc = { total: 0, group: 0, last: 0, seen: false };
  for (const t of all) word(acc, t);
  return acc.seen ? Math.round(acc.total + acc.group) : 0;
}
