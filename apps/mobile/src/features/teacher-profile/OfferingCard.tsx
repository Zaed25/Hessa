import { Card, colors, Text } from "@hessa/ui";
import type { Named, Offering } from "../../data/types";
import { ar } from "../../i18n/ar";
import { fill, formatDuration, formatList, formatMoney } from "../../lib/format";
import { nameOf } from "../shared/labels";

export function OfferingCard({ offering, subjects, grades }: { offering: Offering; subjects: Named[]; grades: Named[] }) {
  const trialPrice = offering.trialPrice === 0 ? ar.common.free : formatMoney(offering.trialPrice);
  return (
    <Card>
      <Text variant="heading">{nameOf(subjects, offering.subjectId)}</Text>
      <Text variant="caption" color={colors.muted}>
        {`${formatList(offering.gradeIds.map((g) => nameOf(grades, g)))} · ${formatList(offering.modes.map((m) => ar.modes[m]))}`}
      </Text>
      <Text>{fill(ar.teacher.lesson, { price: formatMoney(offering.price), duration: formatDuration(offering.durationMin) })}</Text>
      <Text variant="label" color={colors.brand800}>
        {fill(ar.teacher.trial, { price: trialPrice, duration: formatDuration(offering.trialDurationMin) })}
      </Text>
    </Card>
  );
}
