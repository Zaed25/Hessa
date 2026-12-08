import { router } from "expo-router";
import { useState } from "react";
import { Banner, Button, Card, colors, EmptyState, Text } from "@hessa/ui";
import { useDemo, useQuery, useRepos } from "../../data/provider";
import { ar, errorText } from "../../i18n/ar";
import { fill } from "../../lib/format";
import { nameOf } from "../shared/labels";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";

/** The guardian opens the teacher's link and confirms the child (PRD §19.4). */
export function JoinScreen({ code }: { code: string }) {
  const { session, signedIn } = useDemo();
  const repos = useRepos();
  const [error, setError] = useState<string>();
  const data = useQuery(`join:${code}`, async (r) => {
    const [opened, grades, subjects, offerings] = await Promise.all([r.invites.open(code), r.catalog.grades(), r.catalog.subjects(), r.teachers.offerings()]);
    return { opened, grades, subjects, offerings };
  });
  const join = async () => {
    const result = await repos.invites.join({ code, guardianId: session.userId });
    if (result.ok) router.replace("/children");
    else setError(result.error);
  };
  return (
    <Screen>
      <QueryGate query={data}>
        {({ opened, grades, subjects, offerings }) => {
          if (!opened) return <EmptyState title={ar.invite.joinMissing} />;
          const { invite, student, teacher } = opened;
          const subject = nameOf(subjects, offerings.find((o) => o.id === invite.offeringId)?.subjectId ?? "");
          return (
            <Card>
              <Text variant="title">{fill(ar.invite.joinTitle, { teacher: teacher.name, child: student.name })}</Text>
              <Text>{fill(ar.invite.joinBody, { child: student.name, grade: nameOf(grades, student.gradeId), subject })}</Text>
              <JoinAction signedIn={signedIn} teacher={session.role === "teacher"} code={code} onJoin={join} />
              {error ? <Banner tone="danger" text={errorText(error)} /> : null}
              <Text variant="caption" color={colors.muted}>{ar.ledger.note}</Text>
            </Card>
          );
        }}
      </QueryGate>
    </Screen>
  );
}

/** Signed out: sign in first and come back here. A teacher can't claim a child. */
function JoinAction({ signedIn, teacher, code, onJoin }: { signedIn: boolean; teacher: boolean; code: string; onJoin: () => void }) {
  if (!signedIn) return <Button label={ar.auth.joinSignIn} onPress={() => router.push({ pathname: "/welcome", params: { next: `/join/${code}` } })} />;
  if (teacher) return <Banner tone="warning" text={ar.invite.joinTeacher} />;
  return <Button label={ar.invite.joinYes} onPress={onJoin} />;
}
