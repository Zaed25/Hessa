import { useState } from "react";
import { Banner, Button, Card, colors, Text } from "@hessa/ui";
import type { PlanRecord } from "../../data/types";
import { ar, errorText } from "../../i18n/ar";
import { fill, formatDate, formatMoney } from "../../lib/format";
import { PauseEnd } from "./PauseEnd";
import { PlanHeader } from "./PlanHeader";
import { PriceChangeForm } from "./PriceChangeForm";
import type { PlanAction } from "./usePlans";

export function TeacherPlanCard({ plan, title, now, action }: { plan: PlanRecord; title: string; now: number; action: PlanAction }) {
  const [changing, setChanging] = useState(false);
  const failed = action.error?.id === plan.id ? action.error.code : undefined;
  const running = plan.status === "active" || plan.status === "paused";
  return (
    <Card>
      <PlanHeader plan={plan} title={title} now={now} />
      {plan.change ? (
        <Text color={colors.warning}>{fill(ar.plans.changePending, { price: formatMoney(plan.change.price), date: formatDate(plan.change.effectiveFrom) })}</Text>
      ) : null}
      {running && !plan.change && !changing ? <Button kind="secondary" label={ar.plans.changePrice} onPress={() => setChanging(true)} /> : null}
      {changing ? <PriceChangeForm plan={plan} now={now} action={action} onDone={() => setChanging(false)} /> : null}
      <PauseEnd plan={plan} now={now} action={action} />
      {failed ? <Banner tone="danger" text={errorText(failed)} /> : null}
    </Card>
  );
}
