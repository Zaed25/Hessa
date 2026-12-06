import { currentDeadline } from "@hessa/domain";
import { useState } from "react";
import { Badge, Banner, Button, Card, colors, Row, Text } from "@hessa/ui";
import type { Named, Student, TrialRequestRecord } from "../../data/types";
import { ar, errorText } from "../../i18n/ar";
import { fill, formatDateTime, formatDuration, formatQuote, formatRemaining, formatTime } from "../../lib/format";
import { nameOf } from "../shared/labels";
import type { useRequestAction } from "../my-requests/useMyRequests";
import { CounterPanel } from "./CounterPanel";
import { DeclinePanel } from "./DeclinePanel";

type Catalog = { subjects: Named[]; grades: Named[]; areas: Named[] };

interface Props {
  request: TrialRequestRecord;
  child: Student | undefined;
  catalog: Catalog;
  now: number;
  action: ReturnType<typeof useRequestAction>;
}

export function InboxCard({ request, child, catalog, now, action }: Props) {
  const [panel, setPanel] = useState<"counter" | "decline">();
  const run = (fn: Parameters<typeof action.run>[1]) => {
    setPanel(undefined);
    return action.run(request.id, fn);
  };
  const failed = action.error?.id === request.id ? action.error.code : undefined;

  return (
    <Card>
      <RequestDetails request={request} child={child} catalog={catalog} now={now} />
      {request.status === "pending" && !panel ? (
        <Row wrap>
          <Button label={ar.inbox.accept} loading={action.busyId === request.id} onPress={() => run((t) => t.accept(request.id))} style={{ flexGrow: 1 }} />
          <Button kind="secondary" label={ar.inbox.counter} onPress={() => setPanel("counter")} />
          <Button kind="danger" label={ar.inbox.decline} onPress={() => setPanel("decline")} />
        </Row>
      ) : null}
      {panel === "counter" ? (
        <CounterPanel teacherId={request.teacherId} studentId={request.studentId} durationMin={request.durationMin} now={now}
          onSend={(options) => run((t) => t.counter({ id: request.id, options }))} onClose={() => setPanel(undefined)} />
      ) : null}
      {panel === "decline" ? (
        <DeclinePanel onDecline={(reason) => run((t) => t.decline({ id: request.id, reason }))} onClose={() => setPanel(undefined)} />
      ) : null}
      {failed ? <Banner tone="danger" text={errorText(failed)} /> : null}
    </Card>
  );
}

function RequestDetails({ request, child, catalog, now }: Omit<Props, "action">) {
  const childLine = child ? `${child.name} · ${nameOf(catalog.grades, child.gradeId)}` : "";
  const area = child ? nameOf(catalog.areas, child.areaId) : "";
  return (
    <>
      <Row style={{ justifyContent: "space-between" }}>
        <Text variant="heading">{childLine}</Text>
        <Badge tone="brand" label={nameOf(catalog.subjects, request.subjectId)} />
      </Row>
      <Text variant="label">{`${formatDateTime(request.proposedStart)} · ${formatDuration(request.durationMin)}`}</Text>
      <Text color={colors.muted}>{`${ar.modes[request.mode]} · ${area}`}</Text>
      {child?.notes ? <Text variant="caption" color={colors.muted}>{child.notes}</Text> : null}
      {request.message ? <Banner tone="neutral" text={formatQuote(request.message)} /> : null}
      <ReplyStatus request={request} now={now} />
    </>
  );
}

function ReplyStatus({ request, now }: { request: TrialRequestRecord; now: number }) {
  if (request.status === "countered") return <Text variant="caption" color={colors.muted}>{ar.inbox.waitingFamily}</Text>;
  const deadline = currentDeadline(request);
  if (request.status !== "pending" || deadline === undefined) return null;
  return (
    <Text variant="caption" color={colors.warning}>
      {fill(ar.inbox.answerBy, { time: formatTime(deadline), left: formatRemaining(deadline - now) })}
    </Text>
  );
}
