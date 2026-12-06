import type { Tone } from "@hessa/ui";
import { Badge, colors, Row, Text } from "@hessa/ui";
import type { PlanRecord } from "../../data/types";
import { ar } from "../../i18n/ar";
import { fill, formatDate, formatDates, formatDuration, formatMoney, formatSlots } from "../../lib/format";
import { priceOn, toLocal } from "@hessa/domain";

const TONES: Record<PlanRecord["status"], Tone> = {
  offered: "brand", active: "success", paused: "warning", ended: "neutral", declined: "neutral", expired: "neutral",
};

/** The lines every plan card starts with, for both sides. */
export function PlanHeader({ plan, title, now }: { plan: PlanRecord; title: string; now: number }) {
  const today = toLocal(now).date;
  return (
    <>
      <Row style={{ justifyContent: "space-between" }}>
        <Text variant="heading">{title}</Text>
        <Badge tone={TONES[plan.status]} label={ar.plans.status[plan.status]} />
      </Row>
      <Text variant="label">{fill(ar.plans.weekly, { slots: formatSlots(plan.slots), duration: formatDuration(plan.durationMin) })}</Text>
      <Text color={colors.muted}>
        {`${fill(ar.plans.price, { price: formatMoney(priceOn(plan, today > plan.startsOn ? today : plan.startsOn)) })} · ${fill(ar.plans.startsOn, { date: formatDate(plan.startsOn) })}`}
      </Text>
      {plan.pause && plan.status === "paused" ? <Text color={colors.warning}>{fill(ar.plans.pausedUntil, { date: formatDate(plan.pause.to) })}</Text> : null}
      {plan.skipped.length > 0 ? <Text variant="caption" color={colors.warning}>{fill(ar.plans.skipped, { dates: formatDates(plan.skipped) })}</Text> : null}
    </>
  );
}
