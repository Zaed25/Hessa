import { applyFilters, isAtFreeLimit, matchingModes, rankTeachers, type Instant, type SearchFilters } from "@hessa/domain";
import { useQuery } from "../../data/provider";
import type { Repositories } from "../../data/repositories";
import type { Mode, Offering, Student, Teacher } from "../../data/types";

export interface SearchResult {
  id: string;
  teacher: Teacher;
  offering: Offering;
  modes: Mode[];
  firstFreeSlot?: Instant;
  ratingSum: number;
  ratingCount: number;
  isFull: boolean;
}

export interface SearchQuery {
  child: Student | undefined;
  subjectId: string;
  filters: SearchFilters;
}

async function search(repos: Repositories, query: SearchQuery & { child: Student }): Promise<SearchResult[]> {
  const { child, subjectId, filters } = query;
  const [teachers, offerings] = await Promise.all([repos.teachers.list(), repos.teachers.offerings()]);
  const need = { subjectId, gradeId: child.gradeId, areaId: child.areaId };
  const results: SearchResult[] = [];
  for (const offering of offerings) {
    const teacher = teachers.find((t) => t.id === offering.teacherId);
    const matched = teacher ? matchingModes({ offering, teacher, need }) : [];
    const modes = teacher ? applyFilters({ teacher, price: offering.price, modes: matched, filters }) : [];
    if (!teacher || modes.length === 0) continue;
    const [slots, activePlanStudents] = await Promise.all([
      repos.availability.freeSlots({ teacherId: teacher.id, durationMin: offering.trialDurationMin, studentId: child.id }),
      repos.lessons.activePlanStudents(teacher.id),
    ]);
    results.push({
      id: teacher.id, teacher, offering, modes, firstFreeSlot: slots[0],
      ratingSum: teacher.ratingSum, ratingCount: teacher.ratingCount,
      isFull: isAtFreeLimit({ tier: teacher.tier, activePlanStudents }),
    });
  }
  return rankTeachers(results);
}

export function useTeacherSearch(query: SearchQuery) {
  const { child } = query;
  return useQuery(`search:${child?.id}:${query.subjectId}:${JSON.stringify(query.filters)}`, (repos) => (child ? search(repos, { ...query, child }) : Promise.resolve([])));
}

export function useGuardianChildren(guardianId: string) {
  return useQuery(`children:${guardianId}`, (repos) => repos.students.byGuardian(guardianId));
}

export function useCatalog() {
  return useQuery("catalog", async (repos) => {
    const [subjects, grades, areas] = await Promise.all([repos.catalog.subjects(), repos.catalog.grades(), repos.catalog.areas()]);
    return { subjects, grades, areas };
  });
}
