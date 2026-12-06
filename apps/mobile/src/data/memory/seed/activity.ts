import { fromLocal, MINUTE_MS, type LocalDate } from "@hessa/domain";
import type { Lesson, TrialRequestRecord } from "../../types";

/** Fixed demo start so screenshots are repeatable: Saturday 5 Dec 2026, 10:00 Damascus. */
export const DEMO_START_DATE: LocalDate = "2026-12-05";
export const DEMO_NOW = fromLocal(DEMO_START_DATE, 10 * 60);

const at = (date: LocalDate, hour: number, minute = 0) => fromLocal(date, hour * 60 + minute);

/** Lessons that are not from a plan. Plan lessons are generated from the seeded plans. */
export function seedLessons(): Lesson[] {
  return [karimTrial(), yaraTrial()];
}

/** Yara's maths trial with Samer happened on Thursday: Samer can now offer a plan (T7). */
function yaraTrial(): Lesson {
  const start = at("2026-12-03", 16);
  return {
    id: "l-trial-yara-samer", teacherId: "t-samer", studentId: "s-yara", offeringId: "o-samer-math",
    mode: "student_home", start, end: start + 60 * MINUTE_MS, status: "done", price: 30_000, isTrial: true, fromPlan: false,
  };
}

/** Karim's free English trial with Basel happened last Monday. */
function karimTrial(): Lesson {
  const start = at("2026-11-30", 18);
  return {
    id: "l-trial-karim-basel", teacherId: "t-basel", studentId: "s-karim", offeringId: "o-basel-english",
    mode: "online", start, end: start + 45 * MINUTE_MS, status: "done", price: 0, isTrial: true, fromPlan: false,
  };
}

const request = (r: Omit<TrialRequestRecord, "counterOptions"> & Partial<TrialRequestRecord>): TrialRequestRecord => ({
  counterOptions: [],
  ...r,
});

export function seedTrials(): TrialRequestRecord[] {
  return [
    // Two clashing requests to Samer: accepting one shows "time taken" on the other.
    request({ id: "r-rami", studentId: "s-rami", teacherId: "t-samer", subjectId: "math", offeringId: "o-samer-math", mode: "student_home",
      durationMin: 60, sentAt: at("2026-12-05", 8, 30), proposedStart: at("2026-12-06", 16), status: "pending",
      message: "بدنا نركّز عالتفاضل قبل الامتحان التجريبي" }),
    request({ id: "r-dana", studentId: "s-dana", teacherId: "t-samer", subjectId: "math", offeringId: "o-samer-math", mode: "student_home",
      durationMin: 60, sentAt: at("2026-12-05", 9, 15), proposedStart: at("2026-12-06", 16, 30), status: "pending" }),
    // Salma: Reem offered other times; Wassim never answered (expires on read).
    request({ id: "r-salma-reem", studentId: "s-salma", teacherId: "t-reem", subjectId: "physics", offeringId: "o-reem-physics", mode: "teacher_home",
      durationMin: 60, sentAt: at("2026-12-04", 19), proposedStart: at("2026-12-06", 17), status: "countered",
      counteredAt: at("2026-12-05", 9), counterOptions: [at("2026-12-07", 15), at("2026-12-09", 16)] }),
    request({ id: "r-salma-wassim", studentId: "s-salma", teacherId: "t-wassim", subjectId: "physics", offeringId: "o-wassim-physics", mode: "student_home",
      durationMin: 60, sentAt: at("2026-12-04", 8), proposedStart: at("2026-12-06", 17), status: "pending" }),
    request({ id: "r-yara-samer", studentId: "s-yara", teacherId: "t-samer", subjectId: "math", offeringId: "o-samer-math", mode: "student_home",
      durationMin: 60, sentAt: at("2026-12-01", 20), proposedStart: at("2026-12-03", 16), status: "confirmed",
      confirmedStart: at("2026-12-03", 16), lessonStatus: "done" }),
    // Karim's English trial happened; Basel then offered a plan (seed/plans.ts).
    request({ id: "r-karim-basel", studentId: "s-karim", teacherId: "t-basel", subjectId: "english", offeringId: "o-basel-english", mode: "online",
      durationMin: 45, sentAt: at("2026-11-28", 12), proposedStart: at("2026-11-30", 18), status: "confirmed",
      confirmedStart: at("2026-11-30", 18), lessonStatus: "done" }),
  ];
}
