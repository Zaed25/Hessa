import { router } from "expo-router";
import { Button, EmptyState, Text } from "@hessa/ui";
import { useDemo } from "../../data/provider";
import { ar } from "../../i18n/ar";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";
import { RequestCard } from "./RequestCard";
import { useMyRequests, useRequestAction } from "./useMyRequests";

export function MyRequestsScreen() {
  const { session, now } = useDemo();
  const data = useMyRequests(session.userId);
  const action = useRequestAction();

  return (
    <Screen>
      <Text variant="title">{ar.requests.title}</Text>
      <QueryGate query={data}>
        {({ requests, children, teachers, subjects }) =>
          requests.length === 0 ? (
            <EmptyState
              title={ar.requests.empty}
              body={ar.requests.emptyBody}
              action={<Button label={ar.tabs.search} onPress={() => router.push("/search")} />}
            />
          ) : (
            requests.map((request) => (
              <RequestCard
                key={request.id}
                request={request}
                now={now}
                child={children.find((c) => c.id === request.studentId)}
                teacher={teachers.find((t) => t.id === request.teacherId)}
                subjects={subjects}
                action={action}
              />
            ))
          )
        }
      </QueryGate>
    </Screen>
  );
}
