import type { LessonMode } from "./match";

/**
 * The family's own hard filters (PRD 16.9), on top of subject, grade and area.
 * A teacher who fails one doesn't show at all. Nothing set means no limit.
 */
export interface SearchFilters {
  modes?: LessonMode[];
  maxPrice?: number;
  gender?: "male" | "female";
  verifiedOnly?: boolean;
}

interface FilterTeacher {
  gender: "male" | "female";
  verifiedIdentity: boolean;
  verifiedDegree: boolean;
}

/** The places left after the filters; empty means the teacher is out. */
export function applyFilters(input: { teacher: FilterTeacher; price: number; modes: LessonMode[]; filters: SearchFilters }): LessonMode[] {
  const { teacher, filters } = input;
  if (filters.maxPrice !== undefined && input.price > filters.maxPrice) return [];
  if (filters.gender && teacher.gender !== filters.gender) return [];
  if (filters.verifiedOnly && !(teacher.verifiedIdentity || teacher.verifiedDegree)) return [];
  const wanted = filters.modes;
  return wanted && wanted.length > 0 ? input.modes.filter((m) => wanted.includes(m)) : input.modes;
}

/** How many filters are on, shown on the closed "فلاتر" button so none is forgotten. */
export const activeFilterCount = (filters: SearchFilters): number =>
  [(filters.modes?.length ?? 0) > 0, filters.maxPrice !== undefined, filters.gender !== undefined, filters.verifiedOnly === true].filter(Boolean).length;

/** Whether "وسّع البحث" has anything to clear. */
export const isNarrowed = (filters: SearchFilters): boolean => activeFilterCount(filters) > 0;
