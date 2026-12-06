import { addDays, fromLocal, MINUTE_MS, weekdayOf, type LocalDate, type Weekday } from "@hessa/domain";
import type { Lesson, TrialRequestRecord } from "../../types";

/** Fixed demo start so screenshots are repeatable: Saturday 5 Dec 2026, 10:00 Damascus. */
export const DEMO_START_DATE: LocalDate = "2026-12-05";
export const DEMO_NOW = fromLocal(DEMO_START_DATE, 10 * 60);

const at = (date: LocalDate, hour: number, minute = 0) => fromLocal(date, hour * 60 + minute);

interface PlanSeed {
  teacherId: string;
  studentId: string;
  offeringId: string;
  days: Weekday[];
  hour: number;
  durationMin: number;
  price: number;
}

const plans: PlanSeed[] = [
  { teacherId: "t-samer", studentId: "s-lian", offeringId: "o-samer-math", days: [6, 1, 3], hour: 17, durationMin: 90, price: 60_000 },
  { teacherId: "t-samer", studentId: "s-majd", offeringId: "o-samer-math", days: [0, 2], hour: 18, durationMin: 90, price: 60_000 },
  { teacherId: "t-lama", studentId: "s-hala", offeringId: "o-lama-math", days: [6, 2], hour: 15, durationMin: 60, price: 40_000 },
  { teacherId: "t-lama", studentId: "s-tim", offeringId: "o-lama-math", days: [0, 3], hour: 16, durationMin: 60, price: 40_000 },
  { teacherId: "t-lama", studentId: "s-nour", offeringId: "o-lama-math", days: [1, 4], hour: 17, durationMin: 60, price: 40_000 },
];

/** A week of history and four weeks ahead. Older lessons are done; the last few days are left unrecorded to show "awaiting record". */
export function seedLessons(): Lesson[] {
  const lessons: Lesson[] = [];
  for (let offset = -7; offset <= 28; offset++) {
    const date = addDays(DEMO_START_DATE, offset);
    for (const plan of plans.filter((p) => p.days.includes(weekdayOf(date)))) {
      const start = at(date, plan.hour);
      lessons.push({
        id: `l-${plan.studentId}-${date}`,
        teacherId: plan.teacherId,
        studentId: plan.studentId,
        offeringId: plan.offeringId,
        mode: "student_home",
        start,
        end: start + plan.durationMin * MINUTE_MS,
        status: offset < -3 ? "done" : "scheduled",
        price: plan.price,
        isTrial: false,
        fromPlan: true,
      });
    }
  }
  return lessons.concat(confirmedTrial());
}

function confirmedTrial(): Lesson {
  const start = at("2026-12-07", 18);
  return {
    id: "l-trial-karim-basel", teacherId: "t-basel", studentId: "s-karim", offeringId: "o-basel-english",
    mode: "online", start, end: start + 45 * MINUTE_MS, status: "scheduled", price: 0, isTrial: true, fromPlan: false,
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
    // Karim's English trial is confirmed for Monday.
    request({ id: "r-karim-basel", studentId: "s-karim", teacherId: "t-basel", subjectId: "english", offeringId: "o-basel-english", mode: "online",
      durationMin: 45, sentAt: at("2026-12-04", 12), proposedStart: at("2026-12-07", 18), status: "confirmed",
      confirmedStart: at("2026-12-07", 18), lessonStatus: "scheduled" }),
  ];
}
