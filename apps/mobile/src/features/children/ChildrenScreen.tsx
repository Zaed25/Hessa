import { router } from "expo-router";
import { Pressable } from "react-native";
import { Button, Card, childColors, colors, EmptyState, Row, TAP_MIN, Text } from "@hessa/ui";
import { useDemo, useQuery } from "../../data/provider";
import { ar } from "../../i18n/ar";
import { fill, formatMoney } from "../../lib/format";
import { nameOf } from "../shared/labels";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";

function useChildren(guardianId: string) {
  return useQuery(`children-hub:${guardianId}`, async (repos) => {
    const [children, teachers, grades] = await Promise.all([repos.students.byGuardian(guardianId), repos.teachers.list(), repos.catalog.grades()]);
    const pairs = await repos.ledger.pairsForStudents(children.map((c) => c.id));
    return { children, teachers, grades, pairs };
  });
}

/** Family hub: per child, the ledger with each teacher (G12) and the notes (G11). */
export function ChildrenScreen() {
  const { session } = useDemo();
  const data = useChildren(session.userId);
  return (
    <Screen>
      <Text variant="title">{ar.tabs.children}</Text>
      <QueryGate query={data}>
        {({ children, teachers, grades, pairs }) =>
          children.length === 0 ? <EmptyState title={ar.requests.emptyBody} /> : children.map((child, i) => (
            <Card key={child.id} style={{ borderStartWidth: 6, borderStartColor: childColors[i % childColors.length] }}>
              <Text variant="heading">{`${child.name} · ${nameOf(grades, child.gradeId)}`}</Text>
              {pairs.filter((p) => p.studentId === child.id).map((p) => (
                <Pressable key={p.teacherId} accessibilityRole="button" style={{ minHeight: TAP_MIN, justifyContent: "center" }}
                  onPress={() => router.push({ pathname: "/ledger/[teacherId]/[studentId]", params: { teacherId: p.teacherId, studentId: child.id } })}>
                  <Row style={{ justifyContent: "space-between" }}>
                    <Text variant="label">{`${ar.ledger.open} · ${teachers.find((t) => t.id === p.teacherId)?.name ?? ""}`}</Text>
                    <Text color={p.summary.balance > 0 ? colors.brand800 : colors.success}>
                      {p.summary.balance > 0 ? fill(ar.ledger.owes, { amount: formatMoney(p.summary.balance) }) : ar.ledger.settled}
                    </Text>
                  </Row>
                </Pressable>
              ))}
              <Button kind="secondary" label={ar.ledger.notes} onPress={() => router.push({ pathname: "/notes/[studentId]", params: { studentId: child.id } })} />
            </Card>
          ))
        }
      </QueryGate>
    </Screen>
  );
}
