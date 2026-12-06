import { currentDeadline, type TrialStatus } from "@hessa/domain";
import { Badge, Banner, Card, colors, Row, Text, type Tone } from "@hessa/ui";
import type { Named, Student, Teacher, TrialRequestRecord } from "../../data/types";
import { ar, errorText } from "../../i18n/ar";
import { fill, formatDateTime, formatRemaining, formatTime } from "../../lib/format";
import { nameOf } from "../shared/labels";
import { RequestActions } from "./RequestActions";
import type { useRequestAction } from "./useMyRequests";

const TONES: Record<TrialStatus, Tone> = {
  pending: "brand", countered: "warning", confirmed: "success", declined: "danger", counter_declined: "neutral",
  expired: "danger", counter_expired: "neutral", time_taken: "warning", withdrawn: "neutral",
};

interface Props {
  request: TrialRequestRecord;
  child: Student | undefined;
  teacher: Teacher | undefined;
  subjects: Named[];
  now: number;
  action: ReturnType<typeof useRequestAction>;
}

export function RequestCard({ request, child, teacher, subjects, now, action }: Props) {
  const failed = action.error?.id === request.id ? action.error.code : undefined;
  return (
    <Card>
      <Row style={{ justifyContent: "space-between" }}>
        <Text variant="heading">{`${child?.name ?? ""} · ${nameOf(subjects, request.subjectId)}`}</Text>
        <Badge tone={TONES[request.status]} label={ar.requests.status[request.status]} />
      </Row>
      <Text color={colors.muted}>{`${teacher?.name ?? ""} · ${ar.modes[request.mode]}`}</Text>
      <Text variant="label">{formatDateTime(request.confirmedStart ?? request.proposedStart)}</Text>
      <DeadlineLine request={request} now={now} />
      <RequestActions request={request} action={action} />
      {failed ? <Banner tone="danger" text={errorText(failed)} /> : null}
    </Card>
  );
}

function DeadlineLine({ request, now }: { request: TrialRequestRecord; now: number }) {
  const deadline = currentDeadline(request);
  if (deadline === undefined) return null;
  const template = request.status === "countered" ? ar.requests.chooseBy : ar.requests.replyBy;
  return (
    <Text variant="caption" color={colors.muted}>
      {fill(template, { time: formatTime(deadline), left: formatRemaining(deadline - now) })}
    </Text>
  );
}
