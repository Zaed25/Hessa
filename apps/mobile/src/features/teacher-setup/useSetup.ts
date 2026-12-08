import { useDemo, useQuery } from "../../data/provider";

/** Everything the setup steps read, reloaded after each save. */
export function useSetupData() {
  const { session } = useDemo();
  return useQuery(`setup:${session.userId}`, async (r) => {
    const [teacher, offerings, missing, subjects, grades, areas] = await Promise.all([
      r.teachers.get(session.userId), r.teachers.offerings(session.userId), r.teachers.setupMissing(session.userId),
      r.catalog.subjects(), r.catalog.grades(), r.catalog.areas(),
    ]);
    return { teacherId: session.userId, teacher, offerings, missing, subjects, grades, areas };
  });
}

export type SetupData = NonNullable<ReturnType<typeof useSetupData>["data"]>;

// Kept here too so existing screens keep their import.
export { useSave } from "../shared/useSave";
