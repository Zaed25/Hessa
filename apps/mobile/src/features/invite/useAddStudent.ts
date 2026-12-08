import { useState } from "react";
import { useDemo, useQuery, useRepos } from "../../data/provider";
import type { NewStudentInput } from "../../data/repositories";
import type { Invite } from "../../data/types";

export function useAddStudentData() {
  const { session } = useDemo();
  return useQuery(`add-student:${session.userId}`, async (repos) => {
    const [teacher, offerings, grades, subjects] = await Promise.all([
      repos.teachers.get(session.userId), repos.teachers.offerings(session.userId), repos.catalog.grades(), repos.catalog.subjects(),
    ]);
    // A paused subject takes no new students (T9).
    return { teacher, offerings: offerings.filter((o) => !o.paused), grades, subjects };
  });
}

/** Saves the student; keeps the invite so the screen can offer to share its link. */
export function useAddStudent() {
  const repos = useRepos();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [invite, setInvite] = useState<Invite>();
  const [childName, setChildName] = useState("");
  async function save(input: NewStudentInput) {
    setBusy(true);
    setError(undefined);
    const result = await repos.invites.add(input);
    setBusy(false);
    if (result.ok) {
      setInvite(result.value);
      setChildName(input.name.trim());
    }
    else setError(result.error);
  }
  return { save, busy, error, invite, childName };
}
