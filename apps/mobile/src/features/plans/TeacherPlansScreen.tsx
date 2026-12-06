import { router } from "expo-router";
import { Button, Card, EmptyState, Text } from "@hessa/ui";
import { useDemo } from "../../data/provider";
import { ar } from "../../i18n/ar";
import { fill } from "../../lib/format";
import { nameOf } from "../shared/labels";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";
import { Section } from "../shared/Section";
import { TeacherPlanCard } from "./TeacherPlanCard";
import { usePlanAction, useTeacherPlans } from "./usePlans";

/** T7 entry: students ready for a plan, then the teacher's plans. */
export function TeacherPlansScreen() {
  const { session, now } = useDemo();
  const data = useTeacherPlans(session.userId);
  const action = usePlanAction();
  return (
    <Screen>
      <Text variant="title">{ar.plans.title}</Text>
      <QueryGate query={data}>
        {({ plans, offerings, subjects, candidates, students }) => {
          const studentName = (id: string) => students.find((s) => s.id === id)?.name ?? "";
          const subjectOf = (offeringId: string) => nameOf(subjects, offerings.find((o) => o.id === offeringId)?.subjectId ?? "");
          return (
            <>
              {candidates.length > 0 ? (
                <Section title={ar.plans.candidates}>
                  {candidates.map((t) => (
                    <Card key={t.id}>
                      <Text variant="label">{fill(ar.plans.student, { name: studentName(t.studentId), subject: subjectOf(t.offeringId) })}</Text>
                      <Button label={ar.plans.newOffer}
                        onPress={() => router.push({ pathname: "/plan/new", params: { studentId: t.studentId, offeringId: t.offeringId, mode: t.mode } })} />
                    </Card>
                  ))}
                </Section>
              ) : null}
              {plans.length === 0 ? <EmptyState title={ar.plans.empty} /> : null}
              {plans.map((plan) => (
                <TeacherPlanCard key={plan.id} plan={plan} now={now} action={action}
                  title={fill(ar.plans.student, { name: studentName(plan.studentId), subject: subjectOf(plan.offeringId) })} />
              ))}
            </>
          );
        }}
      </QueryGate>
    </Screen>
  );
}
