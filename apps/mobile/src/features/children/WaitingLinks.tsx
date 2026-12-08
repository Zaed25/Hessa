import { router } from "expo-router";
import { Button, Card, Text } from "@hessa/ui";
import { useQuery } from "../../data/provider";
import { ar } from "../../i18n/ar";
import { fill } from "../../lib/format";

/** Children a teacher already added for this number, waiting for the parent to confirm (PRD §19.4). */
export function WaitingLinks({ guardianId }: { guardianId: string }) {
  const data = useQuery(`waiting-links:${guardianId}`, (r) => r.invites.waitingFor(guardianId));
  return (data.data ?? []).map(({ invite, childName, teacherName }) => (
    <Card key={invite.code}>
      <Text>{fill(ar.auth.waiting, { teacher: teacherName, child: childName })}</Text>
      <Button label={ar.auth.confirm} onPress={() => router.push(`/join/${invite.code}`)} />
    </Card>
  ));
}
