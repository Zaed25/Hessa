import { toLocal, type Instant, type LocalDate } from "@hessa/domain";

const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const toArabicDigits = (text: string) => text.replace(/\d/g, (d) => ARABIC_DIGITS[Number(d)]!);

const WEEKDAYS = ["الأحد", "الاتنين", "التلاتا", "الأربعا", "الخميس", "الجمعة", "السبت"];
// Levantine month names, as families say them.
const MONTHS = ["كانون التاني", "شباط", "آذار", "نيسان", "أيار", "حزيران", "تموز", "آب", "أيلول", "تشرين الأول", "تشرين التاني", "كانون الأول"];

/** Hand-rolled instead of Intl: Hermes on older Android ships without Arabic locale data. */
export function formatNumber(value: number): string {
  const grouped = Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, "٬");
  return toArabicDigits(grouped);
}

export function formatDecimal(value: number, digits = 1): string {
  return toArabicDigits(value.toFixed(digits)).replace(".", "٫");
}

export function formatMoney(value: number): string {
  return `${formatNumber(value)} ل.س`;
}

export function formatTime(instant: Instant): string {
  const { minuteOfDay } = toLocal(instant);
  const hours24 = Math.floor(minuteOfDay / 60);
  const minutes = minuteOfDay % 60;
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const period = hours24 < 12 ? "ص" : "م";
  return toArabicDigits(`${hours12}:${String(minutes).padStart(2, "0")}`) + ` ${period}`;
}

export function formatDayName(instant: Instant): string {
  return WEEKDAYS[toLocal(instant).weekday]!;
}

export function formatDate(date: LocalDate): string {
  const [, month, day] = date.split("-").map(Number);
  return `${toArabicDigits(String(day))} ${MONTHS[(month ?? 1) - 1]}`;
}

/** "السبت ١٢ كانون الأول، ٥:٠٠ م" */
export function formatDateTime(instant: Instant): string {
  return `${formatDayName(instant)} ${formatDate(toLocal(instant).date)}، ${formatTime(instant)}`;
}

/** Relative day label used on chips: today, tomorrow, or the weekday and date. */
export function formatDayLabel(instant: Instant, now: Instant): string {
  const day = toLocal(instant).date;
  const today = toLocal(now).date;
  const tomorrow = toLocal(now + 86_400_000).date;
  if (day === today) return "اليوم";
  if (day === tomorrow) return "بكرا";
  return `${formatDayName(instant)} ${formatDate(day)}`;
}

export function formatDuration(minutes: number): string {
  const named: Record<number, string> = { 60: "ساعة", 90: "ساعة ونص", 120: "ساعتين" };
  return named[minutes] ?? `${toArabicDigits(String(minutes))} دقيقة`;
}

/** "بعد ٣ ساعات و١٥ دقيقة" style countdown, rounded down to minutes. */
export function formatRemaining(ms: number): string {
  const totalMin = Math.max(0, Math.floor(ms / 60_000));
  const hours = Math.floor(totalMin / 60);
  const minutes = totalMin % 60;
  if (hours === 0) return `${toArabicDigits(String(minutes))} دقيقة`;
  if (minutes === 0) return `${toArabicDigits(String(hours))} ساعة`;
  return `${toArabicDigits(String(hours))} ساعة و${toArabicDigits(String(minutes))} دقيقة`;
}

/** Years with Levantine counting: سنة, سنتين, ٣–١٠ سنين, ١١+ سنة. */
export function formatYears(n: number): string {
  if (n === 1) return "سنة";
  if (n === 2) return "سنتين";
  return `${formatNumber(n)} ${n <= 10 ? "سنين" : "سنة"}`;
}

/** Replaces {name} placeholders in translation strings. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));
}
