import { monthOf, shiftMonth } from "@hessa/domain";
import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { Button, Card, colors, Row, space, Text } from "@hessa/ui";
import { useDemo, useQuery } from "../../data/provider";
import { ar } from "../../i18n/ar";
import { formatMoney, formatMonth, formatNumber } from "../../lib/format";
import { ListRow } from "../shared/ListRow";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";

/**
 * T10 المدخول (PRD H-T6, round 5d): a page to read, so it has no main button. The month,
 * three numbers, then who still owes; each student opens their ledger.
 */
// Under RTL the earlier month is on the right, so its arrow points right (→ and ← are never mirrored).
export function IncomeScreen() {
  const { session, now } = useDemo();
  const [month, setMonth] = useState(() => monthOf(now));
  const data = useQuery(`income:${session?.userId ?? ""}:${month}`, (r) => r.ledger.income(month));
  const isCurrent = month === monthOf(now);
  return (
    <Screen>
      <Row style={{ justifyContent: "space-between", alignItems: "center" }}>
        <Button compact kind="ghost" label="→" accessibilityLabel={ar.income.prev} onPress={() => setMonth(shiftMonth(month, -1))} />
        <Text variant="heading">{formatMonth(month)}</Text>
        <Button compact kind="ghost" label="←" accessibilityLabel={ar.income.next} disabled={isCurrent} onPress={() => setMonth(shiftMonth(month, 1))} />
      </Row>
      <QueryGate query={data}>
        {(m) => (
          <>
            <Card>
              <Figure label={ar.income.lessons} value={formatNumber(m.lessons)} />
              <Figure label={ar.income.charged} value={formatMoney(m.charged)} />
              <Figure label={ar.income.received} value={formatMoney(m.received)} hint={ar.income.receivedHint} />
            </Card>
            <View style={{ gap: space.xs }}>
              <Text variant="label">{ar.income.owing}</Text>
              <Text variant="caption" color={colors.muted}>{ar.income.owingHint}</Text>
            </View>
            {m.owing.length === 0 ? <Text color={colors.success}>{ar.income.nobodyOwes}</Text> : (
              <Card style={{ paddingVertical: 0, gap: 0 }}>
                {m.owing.map((o, i) => (
                  <ListRow key={o.studentId} first={i === 0} label={m.names[o.studentId] ?? ""} value={formatMoney(o.balance)}
                    onPress={() => router.push({ pathname: "/ledger/[teacherId]/[studentId]", params: { teacherId: session?.userId ?? "", studentId: o.studentId } })} />
                ))}
              </Card>
            )}
          </>
        )}
      </QueryGate>
    </Screen>
  );
}

function Figure({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <Row style={{ justifyContent: "space-between", alignItems: "baseline" }}>
      <View style={{ flex: 1 }}>
        <Text>{label}</Text>
        {hint ? <Text variant="caption" color={colors.muted}>{hint}</Text> : null}
      </View>
      <Text variant="heading">{value}</Text>
    </Row>
  );
}
