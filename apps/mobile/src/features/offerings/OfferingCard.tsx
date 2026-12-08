import { router } from "expo-router";
import { Badge, Button, Card, colors, Row, Text } from "@hessa/ui";
import type { Offering } from "../../data/types";
import { ar } from "../../i18n/ar";
import { fill, formatDuration, formatList, formatMoney } from "../../lib/format";
import { nameOf } from "../shared/labels";
import { MoreToggle } from "../shared/MoreToggle";
import { PauseOffering } from "./PauseOffering";
import type { OfferingsData } from "./useOfferings";

export function OfferingCard({ offering, data }: { offering: Offering; data: OfferingsData }) {
  const trial = offering.trialPrice === 0 ? ar.offerings.free : formatMoney(offering.trialPrice);
  return (
    <Card>
      <Row>
        <Text variant="title">{nameOf(data.subjects, offering.subjectId)}</Text>
        {offering.paused ? <Badge tone="warning" label={ar.offerings.paused} /> : null}
      </Row>
      <Text color={colors.muted}>{`${formatList(offering.gradeIds.map((g) => nameOf(data.grades, g)))} · ${formatList(offering.modes.map((m) => ar.modes[m]))}`}</Text>
      <Text>{fill(ar.offerings.priceLine, { price: formatMoney(offering.price), duration: formatDuration(offering.durationMin) })}</Text>
      <Text color={colors.muted}>{fill(ar.offerings.trialLine, { price: trial })}</Text>
      <Button kind="secondary" label={ar.offerings.edit} accessibilityLabel={`${ar.offerings.edit} · ${nameOf(data.subjects, offering.subjectId)}`} onPress={() => router.push({ pathname: "/offerings/[id]", params: { id: offering.id } })} />
      <MoreToggle label={ar.offerings.more}>
        <PauseOffering offering={offering} teacherId={data.teacherId} />
      </MoreToggle>
    </Card>
  );
}
