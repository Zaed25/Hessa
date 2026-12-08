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
type Ask = "reject" | "reverse";
type Item = { label: string; danger?: boolean; onPress: () => void };

/**
 * What a line offers the person reading it (PRD §19.2). Only "وصلتني" on a payment waiting
 * for the teacher is out in the open; everything else sits behind "⋯". The domain rules
 * still decide what is allowed when pressed.
 */
export function EntryActions({ entry, isTeacher, action, reversed }: Props) {
  const [asking, setAsking] = useState<Ask>();
  const [open, setOpen] = useState(false);
  const run: Run = (fn) => action.run(entry.id, fn);
  if (asking) return <ReasonInput entry={entry} mode={asking} run={run} onDone={() => setAsking(undefined)} />;
  const items = isTeacher ? teacherItems({ entry, reversed, run, ask: setAsking }) : familyItems(entry, run);
  const confirm = isTeacher && entry.kind === "payment" && entry.status === "pending";
  if (!confirm && items.length === 0) return null;
  return (
    <Row wrap>
      {confirm ? <Button compact label={ar.ledger.confirm} onPress={() => run((l) => l.confirm(entry.id))} /> : null}
      <More items={items} open={open} onToggle={() => setOpen(!open)} />
    </Row>
  );
}

function More({ items, open, onToggle }: { items: Item[]; open: boolean; onToggle: () => void }) {
  if (items.length === 0) return null;
  const toggle = <Button compact kind="ghost" label={open ? "✕" : "⋯"} accessibilityLabel={open ? ar.common.cancel : ar.ledger.more} onPress={onToggle} />;
  return <>{open ? items.map((i) => <Button key={i.label} compact kind={i.danger ? "danger" : "ghost"} label={i.label} onPress={i.onPress} />) : null}{toggle}</>;
}

function familyItems(entry: LedgerRecord, run: Run): Item[] {
  const mine = entry.kind === "payment" && entry.status === "pending" && entry.createdBy === "family";
  return mine ? [{ label: ar.ledger.withdraw, onPress: () => void run((l) => l.withdraw(entry.id)) }] : [];
}

function teacherItems({ entry, reversed, run, ask }: { entry: LedgerRecord; reversed: boolean; run: Run; ask: (m: Ask) => void }): Item[] {
  const items: Item[] = [];
  if (entry.kind === "payment" && entry.status === "pending") items.push({ label: ar.ledger.reject, danger: true, onPress: () => ask("reject") });
  // Disputes can no longer be raised (§19.2); ones already in the data can still be closed.
  if (entry.status === "disputed") items.push({ label: ar.ledger.uphold, onPress: () => void run((l) => l.uphold(entry.id)) });
  const canCorrect = !reversed && entry.kind !== "reversal" && (entry.status === "confirmed" || entry.status === "disputed");
  if (canCorrect) items.push({ label: ar.ledger.reverse, onPress: () => ask("reverse") });
  return items;
}

function ReasonInput({ entry, mode, run, onDone }: { entry: LedgerRecord; mode: Ask; run: Run; onDone: () => void }) {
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
