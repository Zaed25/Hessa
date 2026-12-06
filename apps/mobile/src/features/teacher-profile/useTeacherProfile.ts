import { useQuery } from "../../data/provider";

export function useTeacherProfile(teacherId: string, childId: string | undefined) {
  return useQuery(`teacher:${teacherId}:${childId}`, async (repos) => {
    const [teacher, offerings, subjects, grades, areas] = await Promise.all([
      repos.teachers.get(teacherId),
      repos.teachers.offerings(teacherId),
      repos.catalog.subjects(),
      repos.catalog.grades(),
      repos.catalog.areas(),
    ]);
    const firstOffering = offerings[0];
    const slots =
      teacher && firstOffering
        ? await repos.availability.freeSlots({ teacherId, durationMin: firstOffering.trialDurationMin, studentId: childId })
        : [];
    return { teacher, offerings, subjects, grades, areas, firstFreeSlot: slots[0] };
  });
}
