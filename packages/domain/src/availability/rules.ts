/** Booking rules from PRD 16.1–16.2. */
export const AVAILABILITY_RULES = {
  /** Lessons start on a 15-minute grid: no 5:07 starts. */
  slotStepMin: 15,
  /** How far ahead a family can book. */
  horizonDays: 28,
  /** Earliest bookable start, counted from now. */
  minNoticeHours: 3,
  defaultGapMin: 15,
  maxGapMin: 60,
} as const;
