import { DAY_MS, toLocal, type Instant, type LocalDate } from "@hessa/domain";
import { ar } from "../i18n/ar";

const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const toArabicDigits = (text: string) => text.replace(/\d/g, (d) => ARABIC_DIGITS[Number(d)]!);
const t = ar.format;

/** Replaces {name} placeholders in translation strings. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));
}

/** Hand-rolled instead of Intl: Hermes on older Android ships without Arabic locale data. */
export function formatNumber(value: number): string {
  return toArabicDigits(Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, "٬"));
}

export function formatDecimal(value: number, digits = 1): string {
  return toArabicDigits(value.toFixed(digits)).replace(".", "٫");
}

export function formatMoney(value: number): string {
  return fill(t.currency, { amount: formatNumber(value) });
}

export function formatTime(instant: Instant): string {
  return formatClock(toLocal(instant).minuteOfDay);
}

/** Wall-clock time from minutes after midnight, e.g. 1020 → "٥:٠٠ م". */
export function formatClock(minuteOfDay: number): string {
  const hours24 = Math.floor(minuteOfDay / 60);
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const clock = toArabicDigits(`${hours12}:${String(minuteOfDay % 60).padStart(2, "0")}`);
  return `${clock} ${hours24 < 12 ? t.am : t.pm}`;
}

export function formatDayName(instant: Instant): string {
  return t.weekdays[toLocal(instant).weekday]!;
}

export function formatDate(date: LocalDate): string {
  const [, month, day] = date.split("-").map(Number);
  return `${toArabicDigits(String(day))} ${t.months[(month ?? 1) - 1]}`;
}

export function formatDateTime(instant: Instant): string {
  return fill(t.dateTime, { day: formatDayName(instant), date: formatDate(toLocal(instant).date), time: formatTime(instant) });
}

/** Relative day label used on chips: today, tomorrow, or the weekday and date. */
export function formatDayLabel(instant: Instant, now: Instant): string {
  const day = toLocal(instant).date;
  if (day === toLocal(now).date) return t.today;
  if (day === toLocal(now + DAY_MS).date) return t.tomorrow;
  return `${formatDayName(instant)} ${formatDate(day)}`;
}

export function formatDuration(minutes: number): string {
  return t.namedDurations[minutes] ?? fill(t.minutes, { n: toArabicDigits(String(minutes)) });
}

/** Countdown rounded down to minutes. */
export function formatRemaining(ms: number): string {
  const totalMin = Math.max(0, Math.floor(ms / 60_000));
  const h = toArabicDigits(String(Math.floor(totalMin / 60)));
  const m = toArabicDigits(String(totalMin % 60));
  if (totalMin < 60) return fill(t.minutes, { n: m });
  return totalMin % 60 === 0 ? fill(t.hours, { n: h }) : fill(t.hoursMinutes, { h, m });
}

/** Arabic counting after "خبرة": سنة، سنتين، ٣–١٠ سنوات، ١١+ سنة. */
export function formatYears(n: number): string {
  if (n === 1) return t.oneYear;
  if (n === 2) return t.twoYears;
  return fill(n <= 10 ? t.fewYears : t.manyYears, { n: formatNumber(n) });
}

export const formatList = (items: string[]): string => items.join(t.listSeparator);
export const formatQuote = (text: string): string => fill(t.quoted, { text });

/** "السبت ٥:٠٠ م، التلاتا ٦:٠٠ م" */
export function formatSlots(slots: { weekday: number; startMin: number }[]): string {
  return formatList(slots.map((s) => `${t.weekdays[s.weekday]} ${formatClock(s.startMin)}`));
}

export function formatDates(dates: LocalDate[]): string {
  return formatList(dates.map(formatDate));
}

/** "كانون الأول ٢٠٢٦" from "2026-12". */
export function formatMonth(month: string): string {
  const [year, m] = month.split("-").map(Number);
  return `${t.months[(m ?? 1) - 1]} ${toArabicDigits(String(year))}`;
}
