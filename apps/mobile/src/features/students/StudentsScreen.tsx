import { router } from "expo-router";
import { Pressable } from "react-native";
import { Badge, Button, Card, colors, EmptyState, Row, Text } from "@hessa/ui";
import { useDemo, useQuery } from "../../data/provider";
import { ar } from "../../i18n/ar";
import { fill, formatMoney } from "../../lib/format";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";

/** T5: the teacher's students with what each family owes; "ضيف طالب" first (PRD §19.4). */
export function StudentsScreen() {
  const { session } = useDemo();
  const data = useQuery(`students:${session.userId}`, async (repos) => {
    const [pairs, plans, invites] = await Promise.all([repos.ledger.pairsForTeacher(session.userId), repos.plans.forTeacher(session.userId), repos.invites.forTeacher(session.userId)]);
    const fromPlans = plans.filter((p) => p.status !== "declined" && p.status !== "expired").map((p) => p.studentId);
    const ids = [...new Set([...invites.map((i) => i.studentId), ...pairs.map((p) => p.studentId), ...fromPlans])];
    const students = (await Promise.all(ids.map((id) => repos.students.get(id)))).filter((s): s is NonNullable<typeof s> => s !== undefined && !s.archived);
    const waiting = new Set(invites.filter((i) => i.joinedAt === undefined).map((i) => i.studentId));
    return { students, pairs, waiting };
  });
  return (
    <Screen>
      <Text variant="title">{ar.students.title}</Text>
      <Button label={ar.invite.add} onPress={() => router.push("/student/new")} />
      <QueryGate query={data}>
        {({ students, pairs, waiting }) => students.length === 0 ? <EmptyState title={ar.students.empty} /> : students.map((s) => {
          const balance = pairs.find((p) => p.studentId === s.id)?.summary.balance ?? 0;
          return (
            <Pressable key={s.id} accessibilityRole="button" onPress={() => router.push({ pathname: "/student/[id]", params: { id: s.id } })}>
              <Card>
                <Row style={{ justifyContent: "space-between" }}>
                  <Text variant="heading">{s.name}</Text>
                  <Text color={balance > 0 ? colors.brand800 : colors.success}>{balance > 0 ? fill(ar.ledger.owesTeacher, { amount: formatMoney(balance) }) : ar.ledger.settled}</Text>
                </Row>
                {waiting.has(s.id) ? <Badge tone="warning" label={ar.invite.waiting} /> : null}
                {s.notes ? <Text variant="caption" color={colors.muted}>{s.notes}</Text> : null}
              </Card>
            </Pressable>
          );
        })}
      </QueryGate>
    </Screen>
  );
}
