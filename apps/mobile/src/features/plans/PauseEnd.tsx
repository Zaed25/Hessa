import { addDays, toLocal } from "@hessa/domain";
import { useState, type ReactNode } from "react";
import { Button, Card, Chip, Row, Text } from "@hessa/ui";
import type { PlanRecord } from "../../data/types";
import { ar } from "../../i18n/ar";
import { MoreToggle } from "../shared/MoreToggle";
import type { PlanAction } from "./usePlans";

const PAUSE_DAYS = [7, 14, 30] as const;

/**
 * Either side can pause or end a running plan (PRD 16.4, 17.3), behind "⋯" (§19.7); ending asks once more.
 * `extra` puts a side's own less-used action (the teacher's "غيّر السعر") in the same menu, so the card keeps one main button.
 */
export function PauseEnd({ plan, now, action, extra }: { plan: PlanRecord; now: number; action: PlanAction; extra?: ReactNode }) {
  const [panel, setPanel] = useState<"pause" | "end">();
  const tomorrow = addDays(toLocal(now).date, 1);
  const busy = action.busyId === plan.id;
  if (plan.status !== "active" && plan.status !== "paused") return null;

  if (panel === "pause") {
    return (
      <Card>
        <Text variant="label">{ar.plans.pauseFor}</Text>
        <Row wrap>
          {PAUSE_DAYS.map((days) => (
            <Chip key={days} label={ar.plans.pauseOptions[days]}
              onPress={() => !busy && action.run(plan.id, (p) => p.pause({ id: plan.id, from: tomorrow, to: addDays(tomorrow, days - 1) })).then((done) => done && setPanel(undefined))} />
          ))}
        </Row>
        <Button kind="ghost" label={ar.common.cancel} onPress={() => setPanel(undefined)} />
      </Card>
    );
  }
  if (panel === "end") {
    return (
      <Card>
        <Text>{ar.plans.endConfirm}</Text>
        <Row>
          <Button kind="danger" label={ar.plans.endYes} loading={busy} onPress={() => action.run(plan.id, (p) => p.end(plan.id))} style={{ flexGrow: 1 }} />
          <Button kind="ghost" label={ar.common.cancel} onPress={() => setPanel(undefined)} />
        </Row>
      </Card>
    );
  }
  return (
    <MoreToggle label={ar.plans.more}>
      <Row wrap>
        {extra}
        {plan.status === "active" ? <Button kind="secondary" label={ar.plans.pause} onPress={() => setPanel("pause")} /> : null}
        <Button kind="danger" label={ar.plans.end} onPress={() => setPanel("end")} />
      </Row>
    </MoreToggle>
  );
}
