import { Badge, Card, colors, EmptyState, Row, Text } from "@hessa/ui";
import { useDemo } from "../../data/provider";
import { ar } from "../../i18n/ar";
import { formatDateTime } from "../../lib/format";
import { useRequestAction } from "../my-requests/useMyRequests";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";
import { Section } from "../shared/Section";
import { InboxCard } from "./InboxCard";
import { useInbox } from "./useInbox";

export function InboxScreen() {
  const { session, now } = useDemo();
  const data = useInbox(session.userId);
  const action = useRequestAction();

  return (
    <Screen>
      <Text variant="title">{ar.inbox.title}</Text>
      <QueryGate query={data}>
        {({ open, closed, children, subjects, grades, areas }) => (
          <>
            {open.length === 0 ? <EmptyState title={ar.inbox.empty} body={ar.inbox.emptyBody} /> : null}
            {open.map((request) => (
              <InboxCard key={request.id} request={request} now={now} action={action}
                child={children.find((c) => c.id === request.studentId)} catalog={{ subjects, grades, areas }} />
            ))}
            {closed.length > 0 ? (
              <Section title={ar.inbox.history}>
                {closed.map((request) => (
                  <Card key={request.id}>
                    <Row style={{ justifyContent: "space-between" }}>
                      <Text variant="label">{children.find((c) => c.id === request.studentId)?.name ?? ""}</Text>
                      <Badge label={ar.requests.status[request.status]} />
                    </Row>
                    <Text variant="caption" color={colors.muted}>{formatDateTime(request.confirmedStart ?? request.proposedStart)}</Text>
                  </Card>
                ))}
              </Section>
            ) : null}
          </>
        )}
      </QueryGate>
    </Screen>
  );
}
