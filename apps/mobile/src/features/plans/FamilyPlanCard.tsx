import { Banner, Button, Card, Row } from "@hessa/ui";
import { actorOf } from "../../data/actor";
import { useDemo } from "../../data/provider";
import type { PlanRecord } from "../../data/types";
import { ar, errorText } from "../../i18n/ar";
import { fill, formatDate, formatMoney, formatNumber } from "../../lib/format";
import { phonesShared } from "@hessa/domain";
import { CallButton } from "../shared/CallButton";
import { PauseEnd } from "./PauseEnd";
import { PlanHeader } from "./PlanHeader";
import type { PlanAction } from "./usePlans";

interface Props {
  plan: PlanRecord;
  title: string;
  now: number;
  action: PlanAction;
  teacherPhone: string | undefined;
  teacherName: string | undefined;
}

export function FamilyPlanCard({ plan, title, now, action, teacherPhone, teacherName }: Props) {
  const canCall = !!teacherPhone && phonesShared({ trialStatuses: [], planStatuses: [plan.status] });
  const failed = action.error?.id === plan.id ? action.error.code : undefined;
  return (
    <Card>
      <PlanHeader plan={plan} title={title} now={now} />
      {plan.status === "offered" ? <OfferAnswer plan={plan} action={action} /> : null}
      {plan.notice ? <PriceNoticeBanner notice={plan.notice} /> : null}
      {canCall ? <CallButton phone={teacherPhone} name={teacherName ?? ""} /> : null}
      <PauseEnd plan={plan} now={now} action={action} />
      {failed ? <Banner tone="danger" text={errorText(failed)} /> : null}
    </Card>
  );
}

/** No clock on the offer: the family answers when ready (PRD §19.3). */
function OfferAnswer({ plan, action }: { plan: PlanRecord; action: PlanAction }) {
  const answer = { id: plan.id, actor: actorOf(useDemo().session) };
  return (
    <Row>
      <Button label={ar.plans.accept} loading={action.busyId === plan.id} onPress={() => action.run(plan.id, (p) => p.accept(answer))} style={{ flexGrow: 1 }} />
      <Button kind="ghost" label={ar.plans.decline} onPress={() => action.run(plan.id, (p) => p.decline(answer))} />
    </Row>
  );
}

/** The teacher's new price, as news: what changes, from when, and how many booked lessons. */
function PriceNoticeBanner({ notice }: { notice: NonNullable<PlanRecord["notice"]> }) {
  const lessons = notice.count > 0 ? fill(ar.plans.noticeCount, { count: formatNumber(notice.count) }) : ar.plans.changeNone;
  return <Banner tone="warning" text={`${fill(ar.plans.notice, { price: formatMoney(notice.price), date: formatDate(notice.effectiveFrom) })} ${lessons}`} />;
}
