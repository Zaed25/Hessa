import { addDays, toLocal } from "@hessa/domain";
import { useState } from "react";
import { ScrollView, TextInput } from "react-native";
import { Button, Card, Chip, colors, fonts, radius, Row, space, TAP_MIN, Text } from "@hessa/ui";
import type { PlanRecord } from "../../data/types";
import { ar } from "../../i18n/ar";
import { formatDayLabel } from "../../lib/format";
import { Section } from "../shared/Section";
import type { PlanAction } from "./usePlans";

const EFFECTIVE_DAYS_SHOWN = 21;

/** T7 change: new price from a date (tomorrow at the earliest); the family must accept it. */
export function PriceChangeForm({ plan, now, action, onDone }: { plan: PlanRecord; now: number; action: PlanAction; onDone: () => void }) {
  const tomorrow = addDays(toLocal(now).date, 1);
  const [price, setPrice] = useState("");
  const [from, setFrom] = useState(tomorrow);
  const amount = Number(price.replace(/[^\d]/g, ""));
  const send = async () => {
    if (await action.run(plan.id, (p) => p.proposePrice({ id: plan.id, price: amount, effectiveFrom: from }))) onDone();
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
      <Row>
        <Button label={ar.plans.sendChange} disabled={!amount} loading={action.busyId === plan.id} onPress={send} style={{ flexGrow: 1 }} />
        <Button kind="ghost" label={ar.common.cancel} onPress={onDone} />
      </Row>
      <Text variant="caption" color={colors.muted}>{ar.offer.validFor}</Text>
    </Card>
  );
}
