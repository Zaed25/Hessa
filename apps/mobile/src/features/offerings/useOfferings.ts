import { useDemo, useQuery } from "../../data/provider";

/** The signed-in teacher's subjects with the names to show them. */
export function useOfferings() {
  const { session } = useDemo();
  return useQuery(`offerings:${session.userId}`, async (r) => {
    const [offerings, subjects, grades] = await Promise.all([r.teachers.offerings(session.userId), r.catalog.subjects(), r.catalog.grades()]);
    return { teacherId: session.userId, offerings, subjects, grades };
  });
}

export type OfferingsData = NonNullable<ReturnType<typeof useOfferings>["data"]>;
