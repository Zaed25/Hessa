import { router } from "expo-router";
import { Button, Card, Text } from "@hessa/ui";
import { useQuery } from "../../data/provider";
import { ar } from "../../i18n/ar";
import { fill } from "../../lib/format";
import { useSave } from "../shared/useSave";

/**
 * Waiting for this parent to confirm: children a teacher added for this number (PRD §19.4), and
 * students who asked to link their own account (PRD §20).
 */
export function WaitingLinks({ guardianId }: { guardianId: string }) {
  const invites = useQuery(`waiting-links:${guardianId}`, (r) => r.invites.waitingFor(guardianId));
  const students = useQuery(`student-links:${guardianId}`, (r) => r.students.linksWaiting(guardianId));
  const { save, busy } = useSave();
  return (
    <>
      {(invites.data ?? []).map(({ invite, childName, teacherName }) => (
        <Card key={invite.code}>
          <Text>{fill(ar.auth.waiting, { teacher: teacherName, child: childName })}</Text>
          <Button label={ar.auth.confirm} onPress={() => router.push(`/join/${invite.code}`)} />
        </Card>
      ))}
      {(students.data ?? []).map(({ link, studentName }) => (
        <Card key={link.code}>
          <Text>{fill(ar.student.guardianWaiting, { child: studentName })}</Text>
          <Button label={ar.auth.confirm} accessibilityLabel={fill(ar.student.confirmLink, { child: studentName })} loading={busy} onPress={() => void save((r) => r.students.acceptLink({ code: link.code, guardianId }))} />
        </Card>
      ))}
    </>
  );
}
