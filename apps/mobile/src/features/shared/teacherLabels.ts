import { MIN_REVIEWS_TO_SHOW, weightedRating } from "@hessa/domain";
import type { Mode, Named, Teacher } from "../../data/types";
import { ar } from "../../i18n/ar";
import { fill, formatDecimal, formatNumber } from "../../lib/format";
import { nameOf } from "./labels";

/** Says exactly what was verified, never a bare "verified" (PRD H-T1). */
export function verifiedLabel(teacher: Teacher): string {
  const v = ar.teacher.verified;
  if (teacher.verifiedIdentity && teacher.verifiedDegree) return v.both;
  if (teacher.verifiedIdentity) return v.identity;
  return teacher.verifiedDegree ? v.degree : v.none;
}

export function ratingLabel(teacher: Teacher): string {
  if (teacher.ratingCount < MIN_REVIEWS_TO_SHOW) return ar.teacher.newTeacher;
  const rating = weightedRating({ sum: teacher.ratingSum, count: teacher.ratingCount });
  return fill(ar.teacher.rating, { rating: `★ ${formatDecimal(rating)}`, count: formatNumber(teacher.ratingCount) });
}

export function placeLabel(input: { mode: Mode; teacher: Teacher; areas: Named[] | undefined }): string {
  if (input.mode === "teacher_home") return fill(ar.teacher.atTeacher, { area: nameOf(input.areas, input.teacher.homeAreaId) });
  if (input.mode === "student_home") return `${ar.modes.student_home} · ${ar.teacher.sameArea}`;
  return ar.modes.online;
}
