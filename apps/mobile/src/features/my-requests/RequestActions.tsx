import { router } from "expo-router";
import { Banner, Button, Chip, Row, Text } from "@hessa/ui";
import type { TrialRequestRecord } from "../../data/types";
import { ar } from "../../i18n/ar";
import { formatDateTime } from "../../lib/format";
import type { useRequestAction } from "./useMyRequests";

interface Props {
  request: TrialRequestRecord;
  action: ReturnType<typeof useRequestAction>;
}

/** What the family can do next, by request status. */
export function RequestActions({ request, action }: Props) {
  const busy = action.busyId === request.id;
  switch (request.status) {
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

function CounterChoice({ request, action, busy }: Props & { busy: boolean }) {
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
