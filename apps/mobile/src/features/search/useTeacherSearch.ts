import { isAtFreeLimit, matchingModes, rankTeachers, type Instant } from "@hessa/domain";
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

async function search(repos: Repositories, child: Student, subjectId: string): Promise<SearchResult[]> {
  const [teachers, offerings] = await Promise.all([repos.teachers.list(), repos.teachers.offerings()]);
  const need = { subjectId, gradeId: child.gradeId, areaId: child.areaId };
  const results: SearchResult[] = [];
  for (const offering of offerings) {
    const teacher = teachers.find((t) => t.id === offering.teacherId);
    const modes = teacher ? matchingModes({ offering, teacher, need }) : [];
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

export function useTeacherSearch(child: Student | undefined, subjectId: string) {
  return useQuery(`search:${child?.id}:${subjectId}`, (repos) => (child ? search(repos, child, subjectId) : Promise.resolve([])));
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
