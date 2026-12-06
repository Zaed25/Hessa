import { fromLocal, type LocalDate, type Weekday } from "@hessa/domain";
import type { PlanRecord } from "../../types";

interface Seed {
  id: string;
  teacherId: string;
  studentId: string;
  offeringId: string;
  days: [Weekday, number][];
  durationMin: number;
  price: number;
  startsOn: LocalDate;
}

const seeds: Seed[] = [
  { id: "p-lian", teacherId: "t-samer", studentId: "s-lian", offeringId: "o-samer-math", days: [[6, 17 * 60], [1, 17 * 60], [3, 17 * 60]], durationMin: 90, price: 60_000, startsOn: "2026-11-21" },
  { id: "p-majd", teacherId: "t-samer", studentId: "s-majd", offeringId: "o-samer-math", days: [[0, 18 * 60], [2, 18 * 60]], durationMin: 90, price: 60_000, startsOn: "2026-11-22" },
  { id: "p-hala", teacherId: "t-lama", studentId: "s-hala", offeringId: "o-lama-math", days: [[6, 15 * 60], [2, 15 * 60]], durationMin: 60, price: 40_000, startsOn: "2026-11-21" },
  { id: "p-tim", teacherId: "t-lama", studentId: "s-tim", offeringId: "o-lama-math", days: [[0, 16 * 60], [3, 16 * 60]], durationMin: 60, price: 40_000, startsOn: "2026-11-22" },
  // Rana's son: maths with Lama, a different time each day.
  { id: "p-karim", teacherId: "t-lama", studentId: "s-karim", offeringId: "o-lama-math", days: [[1, 17 * 60], [4, 16 * 60]], durationMin: 60, price: 40_000, startsOn: "2026-11-23" },
];

export function seedPlans(): PlanRecord[] {
  const active: PlanRecord[] = seeds.map((s) => ({
    id: s.id, teacherId: s.teacherId, studentId: s.studentId, offeringId: s.offeringId, mode: "student_home",
    slots: s.days.map(([weekday, startMin]) => ({ weekday, startMin })),
    durationMin: s.durationMin, prices: [{ price: s.price, effectiveFrom: s.startsOn }], startsOn: s.startsOn,
    status: "active", skipped: [],
  }));
  // After Karim's free English trial, Basel offered a weekly plan; Rana has not answered yet.
  const offer: PlanRecord = {
    id: "p-karim-english", teacherId: "t-basel", studentId: "s-karim", offeringId: "o-basel-english", mode: "online",
    slots: [{ weekday: 1, startMin: 18 * 60 }, { weekday: 3, startMin: 18 * 60 }], durationMin: 60,
    prices: [{ price: 35_000, effectiveFrom: "2026-12-07" }], startsOn: "2026-12-07",
    status: "offered", offeredAt: fromLocal("2026-12-05", 9 * 60), skipped: [],
  };
  return [...active, offer];
}
