import { lateFee, type CancellationPolicy, type Instant } from "@hessa/domain";
import { Card, colors, Text } from "@hessa/ui";
import type { Offering } from "../../data/types";
import { ar } from "../../i18n/ar";
import { fill, formatDateTime, formatDuration, formatMoney } from "../../lib/format";

/** Price and the cancellation rule with real numbers, shown before sending (PRD 16.5). */
export function BookingSummary({ offering, policy, start }: { offering: Offering; policy: CancellationPolicy; start?: Instant }) {
  const price = offering.trialPrice === 0 ? ar.common.free : formatMoney(offering.trialPrice);
  const fee = lateFee(offering.trialPrice, policy);
  return (
    <Card>
      <Text variant="label">{ar.booking.summary}</Text>
      <Text>{start ? formatDateTime(start) : ar.booking.pickTime}</Text>
      <Text>{`${ar.booking.price}: ${price} · ${formatDuration(offering.trialDurationMin)}`}</Text>
      <Text variant="caption" color={colors.muted}>
        {fill(ar.booking.lateFee, { fee: fee === 0 ? ar.teacher.policy.none : formatMoney(fee) })}
      </Text>
      <Text variant="caption" color={colors.muted}>{ar.booking.reply}</Text>
    </Card>
  );
}
