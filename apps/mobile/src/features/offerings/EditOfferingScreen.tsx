import { addDays, toLocal, type OfferingDraft, type OfferingImpact } from "@hessa/domain";
import { router } from "expo-router";
import { useState } from "react";
import { Banner, Button, Card, EmptyState, Text } from "@hessa/ui";
import { useDemo } from "../../data/provider";
import type { Offering } from "../../data/types";
import { ar, errorText } from "../../i18n/ar";
import { fill, formatNumber } from "../../lib/format";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";
import { useSave } from "../teacher-setup/useSetup";
import { OfferingForm } from "./OfferingForm";
import { useOfferings, type OfferingsData } from "./useOfferings";

/** Add a subject (no id) or edit one. A new price is for new requests; plans follow only if asked. */
export function EditOfferingScreen({ id }: { id?: string }) {
  const data = useOfferings();
  return (
    <Screen>
      <QueryGate query={data}>
        {(d) => {
          const offering = d.offerings.find((o) => o.id === id);
          if (id && !offering) return <EmptyState title={ar.common.loadError} />;
          return <Editor data={d} offering={offering} />;
        }}
      </QueryGate>
    </Screen>
  );
}

function Editor({ data, offering }: { data: OfferingsData; offering?: Offering }) {
  const { save, error, busy } = useSave();
  const [ask, setAsk] = useState<{ price: number; impact: OfferingImpact }>();
  const submit = (draft: OfferingDraft) => void save(async (r) => {
    const result = offering ? await r.teachers.updateOffering({ teacherId: data.teacherId, id: offering.id, ...draft }) : await r.teachers.addOffering({ teacherId: data.teacherId, ...draft });
    if (!result.ok) return result;
    const impact = offering && draft.price !== offering.price ? await r.teachers.offeringImpact({ teacherId: data.teacherId, id: offering.id }) : undefined;
    if (impact?.plans) setAsk({ price: draft.price, impact });
    else router.back();
    return result;
  });
  if (offering && ask) return <Reprice offering={offering} teacherId={data.teacherId} ask={ask} />;
  return (
    <>
      <Text variant="title">{offering ? ar.offerings.edit : ar.offerings.add}</Text>
      <OfferingForm catalog={data} initial={offering} submitLabel={ar.offerings.save} status={{ busy, error }} onSubmit={submit} />
    </>
  );
}

/** "Change their price too?" — each plan moves from tomorrow and its family gets a notice. */
function Reprice({ offering, teacherId, ask }: { offering: Offering; teacherId: string; ask: { price: number; impact: OfferingImpact } }) {
  const { now } = useDemo();
  const { save, error, busy } = useSave();
  const [count, setCount] = useState<number>();
  const reprice = () => void save(async (r) => {
    const result = await r.teachers.repricePlans({ teacherId, id: offering.id, price: ask.price, effectiveFrom: addDays(toLocal(now).date, 1) });
    if (result.ok) setCount(result.value);
    return result;
  });
  if (count !== undefined) {
    return (
      <Card>
        <Banner tone="success" text={fill(ar.offerings.repriced, { count: formatNumber(count) })} />
        <Button kind="ghost" label={ar.invite.done} onPress={() => router.back()} />
      </Card>
    );
  }
  return (
    <Card>
      <Banner tone="success" text={ar.offerings.saved} />
      <Text>{fill(ar.offerings.repriceAsk, { count: formatNumber(ask.impact.plans) })}</Text>
      {error ? <Banner tone="danger" text={errorText(error)} /> : null}
      <Button label={ar.offerings.repriceYes} loading={busy} onPress={reprice} />
      <Button kind="ghost" label={ar.offerings.repriceNo} onPress={() => router.back()} />
    </Card>
  );
}
