import { phonesShared } from "@hessa/domain";
import { router } from "expo-router";
import { Button, colors, Text } from "@hessa/ui";
import { useDemo, useQuery } from "../../data/provider";
import { ar } from "../../i18n/ar";
import { formatDateTime } from "../../lib/format";
import { NoteCard } from "../notes/NoteCard";
import { PlanHeader } from "../plans/PlanHeader";
import { CallButton } from "../shared/CallButton";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";
import { Section } from "../shared/Section";

const UPCOMING_SHOWN = 3;
const NOTES_SHOWN = 3;

/** T6: one student, for the teacher: plan, next lessons, notes, and the ledger. */
export function StudentDetailScreen({ studentId }: { studentId: string }) {
  const { session, now } = useDemo();
  const data = useQuery(`student:${session.userId}:${studentId}`, async (repos) => {
    const [student, plans, lessons, notes, trials] = await Promise.all([
      repos.students.get(studentId), repos.plans.forTeacher(session.userId), repos.lessons.byStudent(studentId), repos.notes.forStudent(studentId),
      repos.trials.forTeacher(session.userId),
    ]);
    const mine = lessons.filter((l) => l.teacherId === session.userId);
    const ours = plans.filter((p) => p.studentId === studentId);
    const shared = phonesShared({ trialStatuses: trials.filter((t) => t.studentId === studentId).map((t) => t.status), planStatuses: ours.map((p) => p.status) });
    return { student, plans: ours, mine, notes: notes.filter((n) => n.teacherId === session.userId), shared };
  });
  return (
    <QueryGate query={data}>
      {({ student, plans, mine, notes, shared }) => (
        <Screen footer={<Button label={ar.ledger.open} onPress={() => router.push({ pathname: "/ledger/[teacherId]/[studentId]", params: { teacherId: session.userId, studentId } })} />}>
          <Text variant="title">{student?.name ?? ""}</Text>
          {student?.notes ? <Text color={colors.muted}>{student.notes}</Text> : null}
          {shared && student ? <CallButton phone={student.guardianPhone} label={ar.contact.callGuardian} /> : null}
          {plans.map((p) => <PlanHeader key={p.id} plan={p} title={ar.plans.title} now={now} />)}
          <Section title={ar.students.upcoming}>
            {mine.filter((l) => l.status === "scheduled" && l.start > now).slice(0, UPCOMING_SHOWN).map((l) => (
              <Text key={l.id}>{formatDateTime(l.start)}</Text>
            ))}
          </Section>
          <Section title={ar.students.recentNotes}>
            {notes.length === 0 ? <Text color={colors.muted}>{ar.note.empty}</Text> : notes.slice(0, NOTES_SHOWN).map((n) => <NoteCard key={n.id} note={n} />)}
          </Section>
        </Screen>
      )}
    </QueryGate>
  );
}
