import { err, ok, type Result } from "../shared/result";
import { MINUTES_PER_DAY } from "../time/units";
import { AVAILABILITY_RULES } from "./rules";
import type { TeacherSchedule } from "./types";

export type ScheduleError = "window_invalid" | "gap_out_of_range" | "max_per_day_invalid";

/** Checked when the teacher saves a schedule, so the slot maths never sees bad input. */
export function validateSchedule(schedule: TeacherSchedule): Result<TeacherSchedule, ScheduleError> {
  const badWindow = schedule.windows.some((w) => w.startMin < 0 || w.endMin > MINUTES_PER_DAY || w.endMin <= w.startMin);
  if (badWindow) return err("window_invalid");
  if (schedule.gapMin < 0 || schedule.gapMin > AVAILABILITY_RULES.maxGapMin) return err("gap_out_of_range");
  const max = schedule.maxLessonsPerDay;
  if (max !== undefined && (!Number.isInteger(max) || max < 1)) return err("max_per_day_invalid");
  return ok(schedule);
}
