import { useState } from "react";
import { Banner, Button, Card, EmptyState, Text } from "@hessa/ui";
import { useDemo } from "../../data/provider";
import type { LedgerRecord } from "../../data/types";
import { ar, errorText } from "../../i18n/ar";
import { fill, formatNumber } from "../../lib/format";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";
import { Section } from "../shared/Section";
import { BalanceCard } from "./BalanceCard";
import { EntryRow } from "./EntryRow";
import { PAYMENT_FORM_ID, PaymentForm } from "./PaymentForm";
import { type LedgerAction, useLedgerAction, useLedgerPair } from "./useLedger";

type Pair = NonNullable<ReturnType<typeof useLedgerPair>["data"]>;

/**
 * G12 for the family and the account part of T6 for the teacher (PRD §19.2): what's left,
 * one button, payments waiting for the teacher, and the full history folded away.
 */
export function LedgerScreen({ teacherId, studentId }: { teacherId: string; studentId: string }) {
  const { session } = useDemo();
  const isTeacher = session.role === "teacher";
  const data = useLedgerPair(teacherId, studentId);
  const action = useLedgerAction();
  const formError = action.error?.id === PAYMENT_FORM_ID ? action.error.code : undefined;
  return (
    <QueryGate query={data}>
      {(pair) => (
        <Screen>
          <Text variant="title">{`${ar.ledger.title} · ${pair.student?.name ?? ""} · ${pair.teacher?.name ?? ""}`}</Text>
          <BalanceCard summary={pair.summary} isTeacher={isTeacher} />
          <PaymentForm teacherId={teacherId} studentId={studentId} isTeacher={isTeacher} balance={pair.summary.balance} action={action} />
          {formError ? <Banner tone="danger" text={errorText(formError)} /> : null}
          {isTeacher ? <ToConfirm pair={pair} action={action} /> : null}
          <History pair={pair} isTeacher={isTeacher} action={action} />
        </Screen>
      )}
    </QueryGate>
  );
}

const waitsForTeacher = (e: LedgerRecord) => e.kind === "payment" && e.status === "pending";

function Rows({ list, pair, isTeacher, action }: { list: LedgerRecord[]; pair: Pair; isTeacher: boolean; action: LedgerAction }) {
  return (
    <Card>
      {list.map((entry) => (
        <EntryRow key={entry.id} entry={entry} isTeacher={isTeacher} action={action}
          lesson={pair.lessons.find((l) => l.id === entry.lessonId)}
          reversed={pair.entries.some((e) => e.reversalOf === entry.id)} />
      ))}
    </Card>
  );
}

/** Payments the family logged: the teacher answers them without opening the history. */
function ToConfirm({ pair, action }: { pair: Pair; action: LedgerAction }) {
  const list = pair.entries.filter(waitsForTeacher);
  if (list.length === 0) return null;
  return <Section title={ar.ledger.toConfirm}><Rows list={list} pair={pair} isTeacher action={action} /></Section>;
}

function History({ pair, isTeacher, action }: { pair: Pair; isTeacher: boolean; action: LedgerAction }) {
  const [open, setOpen] = useState(false);
  if (pair.entries.length === 0) return <EmptyState title={ar.ledger.empty} />;
  const list = isTeacher ? pair.entries.filter((e) => !waitsForTeacher(e)) : pair.entries;
  return (
    <>
      <Button kind="ghost" label={open ? ar.ledger.hideDetails : fill(ar.ledger.details, { count: formatNumber(list.length) })} onPress={() => setOpen(!open)} />
      {open && list.length > 0 ? <Rows list={list} pair={pair} isTeacher={isTeacher} action={action} /> : null}
    </>
  );
}
