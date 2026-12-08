import { useState } from "react";
import { Banner, Button, Card, colors, EmptyState, Text } from "@hessa/ui";
import { useDemo } from "../../data/provider";
import type { LedgerRecord } from "../../data/types";
import { ar, errorText } from "../../i18n/ar";
import { fill, formatNumber } from "../../lib/format";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";
import { CallButton } from "../shared/CallButton";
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
          <Contact pair={pair} isTeacher={isTeacher} />
          <PaymentForm teacherId={teacherId} studentId={studentId} isTeacher={isTeacher} summary={pair.summary} action={action} />
          {formError ? <Banner tone="danger" text={errorText(formError)} /> : null}
          <Waiting pair={pair} isTeacher={isTeacher} action={action} />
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

/** Payments waiting for the teacher stay outside the fold: the teacher confirms, the family can withdraw. */
function Waiting({ pair, isTeacher, action }: { pair: Pair; isTeacher: boolean; action: LedgerAction }) {
  const list = pair.entries.filter(waitsForTeacher);
  if (list.length === 0) return null;
  const title = isTeacher ? ar.ledger.toConfirm : ar.ledger.waiting;
  return <Section title={title}><Rows list={list} pair={pair} isTeacher={isTeacher} action={action} /></Section>;
}

function History({ pair, isTeacher, action }: { pair: Pair; isTeacher: boolean; action: LedgerAction }) {
  const [open, setOpen] = useState(false);
  if (pair.entries.length === 0) return <EmptyState title={ar.ledger.empty} />;
  const list = pair.entries.filter((e) => !waitsForTeacher(e));
  if (list.length === 0) return null;
  return (
    <>
      <Button kind="ghost" label={open ? ar.ledger.hideDetails : fill(ar.ledger.details, { count: formatNumber(list.length) })} onPress={() => setOpen(!open)} />
      {open && list.length > 0 ? <Rows list={list} pair={pair} isTeacher={isTeacher} action={action} /> : null}
    </>
  );
}

/**
 * "عندك سؤال؟" replaces disputes (§19.2): one call. A ledger only exists after an agreed lesson,
 * so the numbers are already shared (§19.6).
 */
function Contact({ pair, isTeacher }: { pair: Pair; isTeacher: boolean }) {
  const phone = isTeacher ? pair.student?.guardianPhone : pair.teacher?.phone;
  if (!phone) return null;
  return (
    <>
      <Text variant="caption" color={colors.muted}>{ar.contact.question}</Text>
      <CallButton phone={phone} label={isTeacher ? ar.contact.callGuardian : ar.contact.callTeacher} />
    </>
  );
}
