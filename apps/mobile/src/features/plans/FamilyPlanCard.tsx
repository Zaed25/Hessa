import { HOUR_MS, PLAN_RULES } from "@hessa/domain";
import { Banner, Button, Card, colors, Row, Text } from "@hessa/ui";
import type { PlanRecord } from "../../data/types";
import { ar, errorText } from "../../i18n/ar";
import { fill, formatDate, formatDateTime, formatMoney, formatNumber, formatRemaining } from "../../lib/format";
import { PauseEnd } from "./PauseEnd";
import { PlanHeader } from "./PlanHeader";
import type { PlanAction } from "./usePlans";

interface Props {
  plan: PlanRecord;
  title: string;
  now: number;
  preview: { count: number; first?: number; oldPrice?: number } | undefined;
  action: PlanAction;
}

export function FamilyPlanCard({ plan, title, now, preview, action }: Props) {
  const failed = action.error?.id === plan.id ? action.error.code : undefined;
  return (
    <Card>
      <PlanHeader plan={plan} title={title} now={now} />
      {plan.status === "offered" ? <OfferAnswer plan={plan} now={now} action={action} /> : null}
      {plan.change ? <ChangeAnswer plan={plan} preview={preview} action={action} /> : null}
      <PauseEnd plan={plan} now={now} action={action} />
      {failed ? <Banner tone="danger" text={errorText(failed)} /> : null}
    </Card>
  );
}

function OfferAnswer({ plan, now, action }: { plan: PlanRecord; now: number; action: PlanAction }) {
  const deadline = (plan.offeredAt ?? now) + PLAN_RULES.offerValidHours * HOUR_MS;
  return (
    <>
      <Text variant="caption" color={colors.warning}>{fill(ar.plans.answerBy, { time: formatDateTime(deadline), left: formatRemaining(deadline - now) })}</Text>
      <Row>
        <Button label={ar.plans.accept} loading={action.busyId === plan.id} onPress={() => action.run(plan.id, (p) => p.accept(plan.id))} style={{ flexGrow: 1 }} />
        <Button kind="ghost" label={ar.plans.decline} onPress={() => action.run(plan.id, (p) => p.decline(plan.id))} />
      </Row>
    </>
  );
}

/** Shows exactly which booked lessons a teacher's new price would touch before the family answers. */
function ChangeAnswer({ plan, preview, action }: Pick<Props, "plan" | "preview" | "action">) {
  const change = plan.change!;
  const summary = preview && preview.count > 0 && preview.first !== undefined
    ? fill(ar.plans.changePreview, { count: formatNumber(preview.count), old: formatMoney(preview.oldPrice ?? 0), price: formatMoney(change.price), first: formatDateTime(preview.first) })
    : ar.plans.changeNone;
  return (
    <Card style={{ backgroundColor: colors.warningSoft }}>
      <Text variant="label">{fill(ar.plans.changeTitle, { price: formatMoney(change.price), date: formatDate(change.effectiveFrom) })}</Text>
      <Text>{summary}</Text>
      <Row wrap>
        <Button label={ar.plans.acceptChange} onPress={() => action.run(plan.id, (p) => p.answerPrice({ id: plan.id, accept: true }))} style={{ flexGrow: 1 }} />
        <Button kind="ghost" label={ar.plans.declineChange} onPress={() => action.run(plan.id, (p) => p.answerPrice({ id: plan.id, accept: false }))} />
      </Row>
    </Card>
  );
}
