import { useQuery } from "../../data/provider";

export function useInbox(teacherId: string) {
  return useQuery(`inbox:${teacherId}`, async (repos) => {
    const [requests, offerings, subjects, grades, areas] = await Promise.all([
      repos.trials.forTeacher(teacherId),
      repos.teachers.offerings(teacherId),
      repos.catalog.subjects(),
      repos.catalog.grades(),
      repos.catalog.areas(),
    ]);
    const children = await Promise.all(requests.map((r) => repos.students.get(r.studentId)));
    const open = requests.filter((r) => r.status === "pending" || r.status === "countered");
    const closed = requests.filter((r) => !open.includes(r)).reverse();
    return { open, closed, children: children.filter((c) => c !== undefined), offerings, subjects, grades, areas };
  });
}

export function useTeacherSlots(input: { teacherId: string; studentId: string; durationMin: number; enabled: boolean }) {
  return useQuery(`slots:${input.teacherId}:${input.studentId}:${input.enabled}`, (repos) =>
    input.enabled ? repos.availability.freeSlots(input) : Promise.resolve([]),
  );
}
