import { WITHDRAWN_BY_FAMILY } from "@hessa/domain";
import { useState } from "react";
import { TextInput } from "react-native";
import { Button, colors, fonts, radius, Row, space, TAP_MIN } from "@hessa/ui";
import type { LedgerRecord } from "../../data/types";
import { ar } from "../../i18n/ar";
import type { LedgerAction } from "./useLedger";

/** Text shown for a line's stored reason, translating stored codes. */
export const reasonText = (reason: string | undefined) => (reason === WITHDRAWN_BY_FAMILY ? ar.ledger.withdrawnByFamily : reason);

type Props = { entry: LedgerRecord; isTeacher: boolean; action: LedgerAction; reversed: boolean };
type Run = (fn: Parameters<LedgerAction["run"]>[1]) => Promise<boolean>;

/**
 * The buttons a line offers to the person looking at it. They only decide what to show;
 * the domain rules still decide what is allowed when pressed.
 */
export function EntryActions({ entry, isTeacher, action, reversed }: Props) {
  const [asking, setAsking] = useState<"reject" | "reverse">();
  const run: Run = (fn) => action.run(entry.id, fn);
  if (asking) return <ReasonInput entry={entry} mode={asking} run={run} onDone={() => setAsking(undefined)} />;
  return isTeacher
    ? <TeacherActions entry={entry} reversed={reversed} run={run} ask={setAsking} />
    : <FamilyActions entry={entry} reversed={reversed} run={run} />;
}

function FamilyActions({ entry, reversed, run }: { entry: LedgerRecord; reversed: boolean; run: Run }) {
  if (entry.kind === "payment" && entry.status === "pending" && entry.createdBy === "family") {
    return <Button compact kind="ghost" label={ar.ledger.withdraw} onPress={() => run((l) => l.withdraw(entry.id))} />;
  }
  const disputable = entry.kind === "charge" && entry.status === "confirmed" && !entry.disputedAt && !reversed;
  return disputable ? <Button compact kind="ghost" label={ar.ledger.dispute} onPress={() => run((l) => l.dispute(entry.id))} /> : null;
}

function TeacherActions({ entry, reversed, run, ask }: { entry: LedgerRecord; reversed: boolean; run: Run; ask: (m: "reject" | "reverse") => void }) {
  const pendingPayment = entry.kind === "payment" && entry.status === "pending";
  const canCorrect = !reversed && entry.kind !== "reversal" && (entry.status === "confirmed" || entry.status === "disputed");
  return (
    <Row wrap>
      {pendingPayment ? <Button compact label={ar.ledger.confirm} onPress={() => run((l) => l.confirm(entry.id))} /> : null}
      {pendingPayment ? <Button compact kind="danger" label={ar.ledger.reject} onPress={() => ask("reject")} /> : null}
      {entry.status === "disputed" ? <Button compact label={ar.ledger.uphold} onPress={() => run((l) => l.uphold(entry.id))} /> : null}
      {canCorrect ? <Button compact kind="ghost" label={ar.ledger.reverse} onPress={() => ask("reverse")} /> : null}
    </Row>
  );
}

function ReasonInput({ entry, mode, run, onDone }: { entry: LedgerRecord; mode: "reject" | "reverse"; run: Run; onDone: () => void }) {
  const [reason, setReason] = useState("");
  const submit = async () => {
    const done = await run((l) => (mode === "reject" ? l.reject({ id: entry.id, reason }) : l.reverse({ id: entry.id, reason })));
    if (done) onDone();
  };
  return (
    <Row>
      <TextInput value={reason} onChangeText={setReason} placeholder={ar.ledger.reasonPrompt} placeholderTextColor={colors.muted} accessibilityLabel={ar.ledger.reasonPrompt}
        style={{ flex: 1, minHeight: TAP_MIN, borderWidth: 1, borderColor: colors.line, borderRadius: radius.control, paddingHorizontal: space.md, fontFamily: fonts.regular }} />
      <Button compact label={ar.ledger.send} onPress={submit} />
      <Button compact kind="ghost" label={ar.common.cancel} onPress={onDone} />
    </Row>
  );
}
