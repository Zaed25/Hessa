import { EmptyState, Text } from "@hessa/ui";
import { useDemo } from "../../data/provider";
import { ar } from "../../i18n/ar";
import { nameOf } from "../shared/labels";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";
import { FamilyPlanCard } from "./FamilyPlanCard";
import { useFamilyPlans, usePlanAction } from "./usePlans";

/** G10: offers to answer first, then running plans, then past ones. */
const ORDER = ["offered", "active", "paused", "ended", "declined", "expired"];

export function FamilyPlansScreen() {
  const { session, now } = useDemo();
  const data = useFamilyPlans(session.userId);
  const action = usePlanAction();
  return (
    <Screen>
      <Text variant="title">{ar.plans.title}</Text>
      <QueryGate query={data}>
        {({ plans, children, teachers, offerings, subjects }) =>
          plans.length === 0 ? (
            <EmptyState title={ar.plans.empty} body={ar.plans.emptyFamily} />
          ) : (
            [...plans].sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status)).map((plan) => {
              const child = children.find((c) => c.id === plan.studentId)?.name ?? "";
              const found = teachers.find((t) => t.id === plan.teacherId);
              const teacher = found?.name ?? "";
              const subject = nameOf(subjects, offerings.find((o) => o.id === plan.offeringId)?.subjectId ?? "");
              return <FamilyPlanCard key={plan.id} plan={plan} now={now} action={action} teacherPhone={found?.phone} teacherName={found?.name} title={`${child} · ${subject} · ${teacher}`} />;
            })
          )
        }
      </QueryGate>
    </Screen>
  );
}
