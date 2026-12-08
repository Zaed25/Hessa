import { familyShouldNudge, phonesShared, reachedTeacher, type TrialStatus } from "@hessa/domain";
import { Badge, Banner, Card, colors, Row, Text, type Tone } from "@hessa/ui";
import type { Named, Student, Teacher, TrialRequestRecord } from "../../data/types";
import { ar, errorText } from "../../i18n/ar";
import { formatDateTime } from "../../lib/format";
import { CallButton } from "../shared/CallButton";
import { nameOf } from "../shared/labels";
import { RequestActions } from "./RequestActions";
import type { useRequestAction } from "./useMyRequests";

const TONES: Record<TrialStatus, Tone> = {
  pending: "brand", countered: "warning", confirmed: "success", declined: "danger", counter_declined: "neutral",
  expired: "danger", counter_expired: "neutral", time_taken: "warning", withdrawn: "neutral",
  awaiting_guardian: "warning", guardian_declined: "neutral",
};

/** A request that closed before the guardian answered never reached the teacher; say so. */
const statusLabel = (request: TrialRequestRecord) =>
  request.status === "expired" && !reachedTeacher(request) ? ar.student.guardianExpired : ar.requests.status[request.status];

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
  const childName = child?.name ?? "";
  return (
    <Card>
      <Row style={{ justifyContent: "space-between" }}>
        <Text variant="heading">{`${childName} · ${nameOf(subjects, request.subjectId)}`}</Text>
        <Badge tone={TONES[request.status]} label={statusLabel(request)} />
      </Row>
      <Text color={colors.muted}>{`${teacher?.name ?? ""} · ${ar.modes[request.mode]}`}</Text>
      <Text variant="label">{formatDateTime(request.confirmedStart ?? request.proposedStart)}</Text>
      {familyShouldNudge(request, now) ? <Banner tone="warning" text={ar.requests.noReply} /> : null}
      <RequestActions request={request} childName={childName} action={action} />
      <CallTeacher request={request} teacher={teacher} />
      {failed ? <Banner tone="danger" text={errorText(failed)} /> : null}
    </Card>
  );
}

/** The teacher's number shows once the first lesson is confirmed (PRD §19.6). */
function CallTeacher({ request, teacher }: { request: TrialRequestRecord; teacher: Teacher | undefined }) {
  if (!teacher || !phonesShared({ trialStatuses: [request.status], planStatuses: [] })) return null;
  return <CallButton phone={teacher.phone} name={teacher.name} />;
}
