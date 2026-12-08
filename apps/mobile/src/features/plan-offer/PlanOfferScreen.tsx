import { addDays, toLocal, type LocalDate, type PlanSlot } from "@hessa/domain";
import { router } from "expo-router";
import { useState } from "react";
import { ScrollView } from "react-native";
import { Banner, Button, Card, Chip, colors, space, Text } from "@hessa/ui";
import { useDemo } from "../../data/provider";
import type { PlanDraft } from "../../data/repositories";
import type { Mode } from "../../data/types";
import { ar, errorText } from "../../i18n/ar";
import { fill, formatDates, formatDayLabel, formatDuration, formatMoney, formatNumber } from "../../lib/format";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";
import { Section } from "../shared/Section";
import { SlotDays } from "./SlotDays";
import { useOfferContext, useOfferPreview, useSendOffer } from "./usePlanOffer";

const START_DAYS_SHOWN = 14;

interface Props {
  studentId: string;
  offeringId: string;
  mode: Mode;
}

/** T7: the teacher builds a weekly plan after a trial and sees clashes before sending. */
export function PlanOfferScreen({ studentId, offeringId, mode }: Props) {
  const { session, now } = useDemo();
  const context = useOfferContext({ teacherId: session.userId, studentId, offeringId });
  const tomorrow = addDays(toLocal(now).date, 1);
  const [slots, setSlots] = useState<PlanSlot[]>([]);
  const [startsOn, setStartsOn] = useState<LocalDate>(tomorrow);
  const offering = context.data?.offering;
  const draft: PlanDraft | undefined = offering
    ? { teacherId: session.userId, studentId, offeringId, mode, slots, price: offering.price, startsOn }
    : undefined;
  const preview = useOfferPreview(draft);
  const { send, sending, error } = useSendOffer();
  const conflicts = preview.data?.conflicts ?? [];
  const submit = async () => draft && (await send(draft)) && router.back();

  return (
    <QueryGate query={context}>
      {({ teacher, student }) =>
        !teacher || !student || !offering ? <Banner tone="danger" text={ar.teacher.notFound} /> : (
          <Screen footer={<Button label={ar.offer.send} loading={sending} disabled={slots.length === 0 || conflicts.length > 0} onPress={submit} />}>
            <Text variant="title">{fill(ar.offer.title, { name: student.name })}</Text>
            <Text color={colors.muted}>{`${formatMoney(offering.price)} · ${formatDuration(offering.durationMin)} · ${ar.modes[mode]}`}</Text>
            <SlotDays schedule={teacher.schedule} durationMin={offering.durationMin} slots={slots} onChange={setSlots} />
            <Section title={ar.offer.startsOn}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }}>
                {Array.from({ length: START_DAYS_SHOWN }, (_, i) => addDays(tomorrow, i)).map((d) => (
                  <Chip key={d} label={formatDayLabel(Date.parse(`${d}T12:00:00Z`), now)} selected={d === startsOn} onPress={() => setStartsOn(d)} />
                ))}
              </ScrollView>
            </Section>
            {slots.length > 0 && preview.data ? (
              <Card>
                <Text variant="label">{ar.offer.check}</Text>
                <Text color={colors.success}>{preview.data.ok.length === 1 ? ar.offer.fitsOne : fill(ar.offer.fits, { count: formatNumber(preview.data.ok.length) })}</Text>
                {conflicts.length > 0 ? <Banner tone="warning" text={`${fill(ar.offer.conflicts, { dates: formatDates(conflicts.map((c) => c.date)) })}. ${ar.offer.fixConflicts}`} /> : null}
                <Text variant="caption" color={colors.muted}>{ar.offer.openUntilAnswered}</Text>
              </Card>
            ) : null}
            {error ? <Banner tone="danger" text={errorText(error)} /> : null}
          </Screen>
        )
      }
    </QueryGate>
  );
}
