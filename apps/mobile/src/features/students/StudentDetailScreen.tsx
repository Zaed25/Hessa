import { phonesShared } from "@hessa/domain";
import { router } from "expo-router";
import { Banner, Button, colors, Text } from "@hessa/ui";
import { useDemo, useQuery } from "../../data/provider";
import { ar } from "../../i18n/ar";
import { formatDateTime } from "../../lib/format";
import { NoteCard } from "../notes/NoteCard";
import { PlanHeader } from "../plans/PlanHeader";
import { CallButton } from "../shared/CallButton";
import { ShareLink } from "../invite/ShareLink";
import type { Invite, Student } from "../../data/types";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";
import { Section } from "../shared/Section";

const UPCOMING_SHOWN = 3;
const NOTES_SHOWN = 3;

/** T6: one student, for the teacher: plan, next lessons, notes, and the ledger. */
export function StudentDetailScreen({ studentId }: { studentId: string }) {
  const { session, now } = useDemo();
  const data = useQuery(`student:${session.userId}:${studentId}`, async (repos) => {
    const [student, plans, lessons, notes, trials, invites, teacher] = await Promise.all([
      repos.students.get(studentId), repos.plans.forTeacher(session.userId), repos.lessons.byStudent(studentId), repos.notes.forStudent(studentId),
      repos.trials.forTeacher(session.userId), repos.invites.forTeacher(session.userId), repos.teachers.get(session.userId),
    ]);
    const invite = invites.find((i) => i.studentId === studentId);
    const mine = lessons.filter((l) => l.teacherId === session.userId);
    const ours = plans.filter((p) => p.studentId === studentId);
    // A teacher who added the student typed the guardian's number, so they can call it.
    const shared = !!invite || phonesShared({ trialStatuses: trials.filter((t) => t.studentId === studentId).map((t) => t.status), planStatuses: ours.map((p) => p.status) });
    return { student, plans: ours, mine, notes: notes.filter((n) => n.teacherId === session.userId), shared, invite, teacherName: teacher?.name ?? "" };
  });
  return (
    <QueryGate query={data}>
      {({ student, plans, mine, notes, shared, invite, teacherName }) => (
        <Screen footer={<Button label={ar.ledger.open} onPress={() => router.push({ pathname: "/ledger/[teacherId]/[studentId]", params: { teacherId: session.userId, studentId } })} />}>
          <Text variant="title">{student?.name ?? ""}</Text>
          {student?.notes ? <Text color={colors.muted}>{student.notes}</Text> : null}
          {shared && student ? <GuardianCall student={student} /> : null}
          {invite && student ? <InviteStatus invite={invite} studentName={student.name} teacherName={teacherName} hasPlan={plans.length > 0} /> : null}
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

/** For a student the teacher added: is the guardian in yet, and the next step (PRD §19.4). */
function InviteStatus({ invite, studentName, teacherName, hasPlan }: { invite: Invite; studentName: string; teacherName: string; hasPlan: boolean }) {
  const offer = () => router.push({ pathname: "/plan/new", params: { studentId: invite.studentId, offeringId: invite.offeringId, mode: invite.mode } });
  return (
    <>
      {invite.joinedAt === undefined ? (
        <>
          <Banner tone="warning" text={ar.invite.waiting} />
          <ShareLink invite={invite} teacherName={teacherName} childName={studentName} label={ar.invite.resend} />
        </>
      ) : null}
      {hasPlan ? null : <Button kind="secondary" label={ar.invite.offerPlan} onPress={offer} />}
    </>
  );
}

/** A minor with no guardian yet has no number to share; their own is never shown (PRD §20). */
function GuardianCall({ student }: { student: Student }) {
  return student.guardianPhone ? <CallButton phone={student.guardianPhone} name={student.name} guardianOf /> : null;
}
