import { lessonPayment, type PaymentMethod } from "@hessa/domain";
import { router } from "expo-router";
import { useState } from "react";
import { Banner, Button, Card, Chip, Row, Text } from "@hessa/ui";
import type { LedgerRecord, Lesson } from "../../data/types";
import { ar, errorText } from "../../i18n/ar";
import { fill, formatMoney } from "../../lib/format";
import { useLedgerAction } from "../ledger/useLedger";

const METHODS = Object.keys(ar.ledger.methods) as PaymentMethod[];

/**
 * Paying after each lesson (PRD §20): the student or the parent logs that lesson's amount in
 * one tap, the teacher confirms it on the account. The lesson screen is a family route (paths.ts).
 */
export function PayLesson({ lesson, entries }: { lesson: Lesson; entries: LedgerRecord[] }) {
  const pair = { teacherId: lesson.teacherId, studentId: lesson.studentId };
  return (
    <>
      <LessonPaymentState lesson={lesson} entries={entries} />
      <Button kind="secondary" label={ar.ledger.open} onPress={() => router.push({ pathname: "/ledger/[teacherId]/[studentId]", params: pair })} />
    </>
  );
}

function LessonPaymentState({ lesson, entries }: { lesson: Lesson; entries: LedgerRecord[] }) {
  const logged = entries.find((e) => e.kind === "payment" && e.lessonId === lesson.id && e.status !== "rejected");
  if (logged) {
    const amount = formatMoney(-logged.amount);
    return logged.status === "pending"
      ? <Banner tone="warning" text={fill(ar.ledger.lessonWaiting, { amount })} />
      : <Banner tone="success" text={fill(ar.ledger.lessonPaid, { amount })} />;
  }
  const due = lessonPayment({ entries, lessonId: lesson.id });
  return due > 0 ? <PayNow lesson={lesson} due={due} /> : null;
}

function PayNow({ lesson, due }: { lesson: Lesson; due: number }) {
  const action = useLedgerAction();
  const [method, setMethod] = useState<PaymentMethod>("cash");
  const amount = formatMoney(due);
  const pay = () =>
    action.run(lesson.id, (l) => l.logPayment({ teacherId: lesson.teacherId, studentId: lesson.studentId, amount: due, method, lessonId: lesson.id }));
  return (
    <Card>
      <Text variant="label">{fill(ar.ledger.lessonDue, { amount })}</Text>
      <Row wrap>{METHODS.map((m) => <Chip key={m} label={ar.ledger.methods[m]} selected={m === method} onPress={() => setMethod(m)} />)}</Row>
      <Button label={fill(ar.ledger.paidLesson, { amount })} loading={action.busyId === lesson.id} onPress={pay} />
      {action.error ? <Banner tone="danger" text={errorText(action.error.code)} /> : null}
    </Card>
  );
}
