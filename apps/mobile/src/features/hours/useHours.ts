import { useDemo, useQuery } from "../../data/provider";

/** The signed-in teacher's schedule, for "أوقاتي". */
export function useHours() {
  const { session } = useDemo();
  return useQuery(`hours:${session.userId}`, async (r) => {
    const [teacher, offerings] = await Promise.all([r.teachers.get(session.userId), r.teachers.offerings(session.userId)]);
    return { teacherId: session.userId, schedule: teacher?.schedule, shortestLesson: Math.min(60, ...offerings.map((o) => o.durationMin)) };
  });
}

export type HoursData = NonNullable<ReturnType<typeof useHours>["data"]>;
