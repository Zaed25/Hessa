import { router } from "expo-router";
import { Banner, Button, Chip, Row, Text } from "@hessa/ui";
import { useDemo } from "../../data/provider";
import type { TrialRequestRecord } from "../../data/types";
import { ar } from "../../i18n/ar";
import { fill, formatDateTime } from "../../lib/format";
import type { useRequestAction } from "./useMyRequests";

interface Props {
  request: TrialRequestRecord;
  childName: string;
  action: ReturnType<typeof useRequestAction>;
}

/** What the family can do next, by request status. */
export function RequestActions({ request, childName, action }: Props) {
  const busy = action.busyId === request.id;
  switch (request.status) {
    case "awaiting_guardian":
      return <AwaitingGuardian request={request} childName={childName} action={action} busy={busy} />;
    case "countered":
      return <CounterChoice request={request} action={action} busy={busy} />;
    case "pending":
      return <Button kind="danger" label={ar.requests.withdraw} loading={busy} onPress={() => action.run(request.id, (t) => t.withdraw(request.id))} />;
    case "time_taken":
      return (
        <>
          <Banner tone="warning" text={ar.requests.takenHint} />
          <Button kind="secondary" label={ar.booking.pickTime}
            onPress={() => router.push({ pathname: "/book/[teacherId]", params: { teacherId: request.teacherId, childId: request.studentId } })} />
        </>
      );
    case "expired":
    case "declined":
      return <Button kind="secondary" label={ar.requests.similar} onPress={() => router.push("/search")} />;
    default:
      return null;
  }
}

function CounterChoice({ request, action, busy }: Omit<Props, "childName"> & { busy: boolean }) {
  return (
    <>
      <Text variant="label">{ar.requests.pickOne}</Text>
      <Row wrap>
        {request.counterOptions.map((option) => (
          <Chip key={option} label={formatDateTime(option)} onPress={() => !busy && action.run(request.id, (t) => t.choose({ id: request.id, option }))} />
        ))}
      </Row>
      <Button kind="ghost" label={ar.requests.noneFit} disabled={busy} onPress={() => action.run(request.id, (t) => t.declineCounter(request.id))} />
    </>
  );
}

/** A minor's home-visit request: the linked guardian answers it, the student waits or withdraws (PRD §20). */
function AwaitingGuardian({ request, childName, action, busy }: Props & { busy: boolean }) {
  const { session } = useDemo();
  if (session.role !== "guardian") {
    return (
      <>
        <Banner tone="warning" text={ar.student.awaitingHint} />
        <Button kind="danger" label={ar.requests.withdraw} loading={busy} onPress={() => action.run(request.id, (t) => t.withdraw(request.id))} />
      </>
    );
  }
  const answer = { id: request.id, guardianId: session.userId };
  return (
    <>
      <Text>{fill(ar.student.guardianAsk, { child: childName })}</Text>
      <Row>
        <Button label={ar.student.approve} loading={busy} onPress={() => action.run(request.id, (t) => t.guardianApprove(answer))} style={{ flexGrow: 1 }} />
        <Button kind="ghost" label={ar.student.refuse} disabled={busy} onPress={() => action.run(request.id, (t) => t.guardianDecline(answer))} />
      </Row>
    </>
  );
}
