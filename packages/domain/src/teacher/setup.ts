import type { WeeklyWindow } from "../availability/types";
import type { LessonMode } from "../search/match";
import { err, ok, type Result } from "../shared/result";
import type { Weekday } from "../time/damascus";
import { MINUTES_PER_DAY } from "../time/units";

/*
 * Teacher setup (PRD H-T1, round 3 plan): the few things a teacher needs before families can
 * find them — what they teach and for how much, where, and when. Everything else waits on a
 * "كمّل ملفك" list.
 */

export const OFFERING_RULES = {
  durations: [45, 60, 90, 120],
  trialDurationMin: 60,
  /** Prices are whole new-lira amounts; the trial defaults to half, rounded down to 25. */
  trialRounding: 25,
} as const;

export type SetupError =
  | "subject_required" | "grades_required" | "modes_required" | "price_invalid" | "duration_invalid"
  | "home_area_required" | "service_areas_required" | "days_required" | "hours_invalid" | "hours_too_short";

export interface OfferingDraft {
  subjectId: string;
  gradeIds: string[];
  modes: LessonMode[];
  price: number;
  durationMin: number;
  /** Left out: half the price. Zero means a free trial. */
  trialPrice?: number;
}

export interface CheckedOffering extends Required<OfferingDraft> {
  trialDurationMin: number;
}

/** Half the price, rounded down to 25, but never free by accident: at least 25 (or the price itself). */
export const defaultTrialPrice = (price: number): number => {
  const step = OFFERING_RULES.trialRounding;
  return Math.min(price, Math.max(step, Math.floor(price / 2 / step) * step));
};

const isAmount = (n: number) => Number.isInteger(n) && n > 0;

export function validateOffering(d: OfferingDraft): Result<CheckedOffering, SetupError> {
  if (!d.subjectId) return err("subject_required");
  if (d.gradeIds.length === 0) return err("grades_required");
  if (d.modes.length === 0) return err("modes_required");
  if (!isAmount(d.price)) return err("price_invalid");
  if (!(OFFERING_RULES.durations as readonly number[]).includes(d.durationMin)) return err("duration_invalid");
  const trialPrice = d.trialPrice ?? defaultTrialPrice(d.price);
  if (!Number.isInteger(trialPrice) || trialPrice < 0 || trialPrice > d.price) return err("price_invalid");
  return ok({ ...d, gradeIds: [...new Set(d.gradeIds)], modes: [...new Set(d.modes)], trialPrice, trialDurationMin: OFFERING_RULES.trialDurationMin });
}

export interface PlacesDraft {
  /** All the modes the teacher's subjects offer. */
  modes: LessonMode[];
  homeAreaId?: string;
  serviceAreaIds: string[];
}

/** At home needs the teacher's own area; at the student's needs the areas they travel to. */
export function validatePlaces(d: PlacesDraft): Result<{ homeAreaId: string; serviceAreaIds: string[] }, SetupError> {
  if (d.modes.includes("teacher_home") && !d.homeAreaId) return err("home_area_required");
  if (d.modes.includes("student_home") && d.serviceAreaIds.length === 0) return err("service_areas_required");
  const serviceAreaIds = d.modes.includes("student_home") ? [...new Set(d.serviceAreaIds)] : [];
  return ok({ homeAreaId: d.homeAreaId ?? serviceAreaIds[0] ?? "", serviceAreaIds });
}

/**
 * The quick setup takes one time range for the chosen days; "أوقاتي" refines it per day.
 * The range must fit at least one lesson, or the teacher would look set up yet never be bookable.
 */
export function weeklyHours(d: { days: Weekday[]; startMin: number; endMin: number; lessonMin: number }): Result<WeeklyWindow[], SetupError> {
  if (d.days.length === 0) return err("days_required");
  const whole = Number.isInteger(d.startMin) && Number.isInteger(d.endMin);
  if (!whole || d.startMin < 0 || d.endMin > MINUTES_PER_DAY || d.endMin <= d.startMin) return err("hours_invalid");
  if (d.endMin - d.startMin < d.lessonMin) return err("hours_too_short");
  return ok([...new Set(d.days)].sort((a, b) => a - b).map((weekday) => ({ weekday, startMin: d.startMin, endMin: d.endMin })));
}

export type SetupStep = "offering" | "places" | "hours";

export interface SetupState {
  offeringModes: LessonMode[][];
  homeAreaId: string;
  serviceAreaIds: string[];
  windows: number;
}

/** What still keeps the teacher out of search, in the order the wizard asks it. */
export function setupMissing(t: SetupState): SetupStep[] {
  const missing: SetupStep[] = [];
  if (t.offeringModes.length === 0) missing.push("offering");
  const modes = t.offeringModes.flat();
  if (!validatePlaces({ modes, homeAreaId: t.homeAreaId || undefined, serviceAreaIds: t.serviceAreaIds }).ok) missing.push("places");
  if (t.windows === 0) missing.push("hours");
  return missing;
}
