import { Banner, Button, Text } from "@hessa/ui";
import { useQuery } from "../../data/provider";
import type { Offering } from "../../data/types";
import { ar, errorText } from "../../i18n/ar";
import { fill, formatNumber } from "../../lib/format";
import { useSave } from "../teacher-setup/useSetup";

/** Pause with the count of what stays as it is (PRD §16.11); resume in one tap. */
export function PauseOffering({ offering, teacherId }: { offering: Offering; teacherId: string }) {
  const { save, error, busy } = useSave();
  const impact = useQuery(`offering-impact:${offering.id}`, (r) => r.teachers.offeringImpact({ teacherId, id: offering.id }));
  const set = (paused: boolean) => void save((r) => r.teachers.setOfferingPaused({ teacherId, id: offering.id, paused }));
  if (offering.paused) return <Button kind="secondary" label={ar.offerings.resume} loading={busy} onPress={() => set(false)} />;
  return (
    <>
      <Text>{ar.offerings.pause}</Text>
      {impact.data ? <Text>{fill(ar.offerings.pauseImpact, { plans: formatNumber(impact.data.plans), requests: formatNumber(impact.data.openRequests) })}</Text> : null}
      {error ? <Banner tone="danger" text={errorText(error)} /> : null}
      <Button kind="danger" label={ar.offerings.pauseConfirm} loading={busy} onPress={() => set(true)} />
    </>
  );
}
