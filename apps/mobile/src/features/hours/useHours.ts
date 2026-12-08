import { useDemo, useQuery } from "../../data/provider";

/** The signed-in teacher's schedule, for "أوقاتي". */
export function useHours() {
  const { session } = useDemo();
  return useQuery(`hours:${session.userId}`, async (r) => {
    const teacher = await r.teachers.get(session.userId);
    return { teacherId: session.userId, schedule: teacher?.schedule };
  });
}

export type HoursData = NonNullable<ReturnType<typeof useHours>["data"]>;
