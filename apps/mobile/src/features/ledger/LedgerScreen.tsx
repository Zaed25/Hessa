import { Banner, Card, EmptyState, Text } from "@hessa/ui";
import { useDemo } from "../../data/provider";
import { ar, errorText } from "../../i18n/ar";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";
import { BalanceCard } from "./BalanceCard";
import { EntryRow } from "./EntryRow";
import { PAYMENT_FORM_ID, PaymentForm } from "./PaymentForm";
import { useLedgerAction, useLedgerPair } from "./useLedger";

/** G12 for the family, and the ledger part of T6 for the teacher: same numbers on both sides (PRD 4). */
export function LedgerScreen({ teacherId, studentId }: { teacherId: string; studentId: string }) {
  const { session } = useDemo();
  const isTeacher = session.role === "teacher";
  const data = useLedgerPair(teacherId, studentId);
  const action = useLedgerAction();
  const formError = action.error?.id === PAYMENT_FORM_ID ? action.error.code : undefined;
  return (
    <QueryGate query={data}>
      {({ entries, summary, teacher, student, lessons }) => (
        <Screen>
          <Text variant="title">{`${ar.ledger.title} · ${student?.name ?? ""} · ${teacher?.name ?? ""}`}</Text>
          <BalanceCard summary={summary} isTeacher={isTeacher} />
          <PaymentForm teacherId={teacherId} studentId={studentId} action={action} />
          {formError ? <Banner tone="danger" text={errorText(formError)} /> : null}
          {entries.length === 0 ? <EmptyState title={ar.ledger.empty} /> : (
            <Card>
              {entries.map((entry) => (
                <EntryRow key={entry.id} entry={entry} isTeacher={isTeacher} action={action}
                  lesson={lessons.find((l) => l.id === entry.lessonId)}
                  reversed={entries.some((e) => e.reversalOf === entry.id)} />
              ))}
            </Card>
          )}
        </Screen>
      )}
    </QueryGate>
  );
}
