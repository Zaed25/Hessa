import { addDays, parseAmount, toLocal } from "@hessa/domain";
import { useState } from "react";
import { ScrollView, TextInput } from "react-native";
import { Button, Card, Chip, colors, fonts, radius, Row, space, TAP_MIN, Text } from "@hessa/ui";
import { useQuery } from "../../data/provider";
import type { PlanRecord } from "../../data/types";
import { ar } from "../../i18n/ar";
import { fill, formatDateTime, formatDayLabel, formatMoney, formatNumber } from "../../lib/format";
import { Section } from "../shared/Section";
import type { PlanAction } from "./usePlans";

const EFFECTIVE_DAYS_SHOWN = 21;

/**
 * T7 change: new price from a date (tomorrow at the earliest). It applies when sent and the
 * family is told (PRD §19.3); the teacher sees which booked lessons change before sending.
 */
export function PriceChangeForm({ plan, now, action, onDone }: { plan: PlanRecord; now: number; action: PlanAction; onDone: () => void }) {
  const tomorrow = addDays(toLocal(now).date, 1);
  const [price, setPrice] = useState("");
  const [from, setFrom] = useState(tomorrow);
  const amount = parseAmount(price);
  const send = async () => {
    if (await action.run(plan.id, (p) => p.changePrice({ id: plan.id, price: amount, effectiveFrom: from }))) onDone();
  };
  return (
    <Card>
      <Section title={ar.plans.newPrice}>
        <TextInput value={price} onChangeText={setPrice} keyboardType="number-pad" accessibilityLabel={ar.plans.newPrice}
          style={{ minHeight: TAP_MIN, borderWidth: 1, borderColor: colors.line, borderRadius: radius.control, paddingHorizontal: space.md, fontFamily: fonts.regular, fontSize: 16 }} />
      </Section>
      <Section title={ar.plans.effectiveFrom}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }}>
          {Array.from({ length: EFFECTIVE_DAYS_SHOWN }, (_, i) => addDays(tomorrow, i)).map((d) => (
            <Chip key={d} label={formatDayLabel(Date.parse(`${d}T12:00:00Z`), now)} selected={d === from} onPress={() => setFrom(d)} />
          ))}
        </ScrollView>
      </Section>
      {amount > 0 ? <Effect planId={plan.id} price={amount} from={from} /> : null}
      <Row>
        <Button label={ar.plans.sendChange} disabled={!amount} loading={action.busyId === plan.id} onPress={send} style={{ flexGrow: 1 }} />
        <Button kind="ghost" label={ar.common.cancel} onPress={onDone} />
      </Row>
      <Text variant="caption" color={colors.muted}>{ar.plans.familyTold}</Text>
    </Card>
  );
}

/** "6 lessons go from 500 to 600, first one on 1 March" before anything is sent (PRD 16.4). */
function Effect({ planId, price, from }: { planId: string; price: number; from: string }) {
  const preview = useQuery(`price-preview:${planId}:${price}:${from}`, (repos) => repos.plans.previewPrice({ id: planId, price, effectiveFrom: from }));
  const p = preview.data;
  if (!p) return null;
  const text = p.count > 0 && p.first !== undefined
    ? fill(ar.plans.changePreview, { count: formatNumber(p.count), old: formatMoney(p.oldPrice ?? 0), price: formatMoney(price), first: formatDateTime(p.first) })
    : ar.plans.changeNone;
  return <Text color={colors.warning}>{text}</Text>;
}
