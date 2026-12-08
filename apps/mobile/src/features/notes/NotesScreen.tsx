import { EmptyState, Text } from "@hessa/ui";
import { useQuery } from "../../data/provider";
import { ar } from "../../i18n/ar";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";
import { NoteCard } from "./NoteCard";

/** G11: a child's lesson notes, newest first. */
export function NotesScreen({ studentId }: { studentId: string }) {
  const data = useQuery(`notes:${studentId}`, async (repos) => {
    const [notes, student, teachers] = await Promise.all([repos.notes.forStudent(studentId), repos.students.get(studentId), repos.teachers.list()]);
    return { notes, student, teachers };
  });
  return (
    <QueryGate query={data}>
      {({ notes, student, teachers }) => (
        <Screen>
          <Text variant="title">{`${ar.ledger.notes} · ${student?.name ?? ""}`}</Text>
          {notes.length === 0 ? <EmptyState title={ar.note.empty} /> : notes.map((n) => (
            <NoteCard key={n.id} note={n} subtitle={teachers.find((t) => t.id === n.teacherId)?.name} />
          ))}
        </Screen>
      )}
    </QueryGate>
  );
}
