import { type LedgerSummary, parseAmount, type PaymentMethod, suggestedPayment } from "@hessa/domain";
import { useState } from "react";
import { TextInput } from "react-native";
import { Button, Card, Chip, colors, fonts, radius, Row, space, TAP_MIN } from "@hessa/ui";
import { ar } from "../../i18n/ar";
import { Section } from "../shared/Section";
import type { LedgerAction } from "./useLedger";

const METHODS = Object.keys(ar.ledger.methods) as PaymentMethod[];
const FORM_ID = "payment-form";

interface Props {
  teacherId: string;
  studentId: string;
  isTeacher: boolean;
  /** The amount starts with what's left (minus payments waiting), so one tap is usually enough. */
  summary: LedgerSummary;
  action: LedgerAction;
}

/** The one main button: "قبضت" for the teacher, "دفعت" for the family (PRD §19.2). */
export function PaymentForm({ teacherId, studentId, isTeacher, summary, action }: Props) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<PaymentMethod>("cash");
  const label = isTeacher ? ar.ledger.paidTeacher : ar.ledger.paidFamily;
  const value = parseAmount(amount);
  const start = () => {
    const suggested = suggestedPayment(summary);
    setAmount(suggested > 0 ? String(suggested) : "");
    setOpen(true);
  };
  if (!open) return <Button label={label} onPress={start} />;
  const save = async () => {
    if (await action.run(FORM_ID, (l) => l.logPayment({ teacherId, studentId, amount: value, method }))) setOpen(false);
  };
  return (
    <Card>
      <Section title={ar.ledger.amount}>
        <TextInput value={amount} onChangeText={setAmount} keyboardType="number-pad" accessibilityLabel={ar.ledger.amount}
          style={{ minHeight: TAP_MIN, borderWidth: 1, borderColor: colors.line, borderRadius: radius.control, paddingHorizontal: space.md, fontFamily: fonts.regular, fontSize: 16 }} />
      </Section>
      <Section title={ar.ledger.method}>
        <Row wrap>{METHODS.map((m) => <Chip key={m} label={ar.ledger.methods[m]} selected={m === method} onPress={() => setMethod(m)} />)}</Row>
      </Section>
      <Row>
        <Button label={ar.ledger.save} disabled={!value} loading={action.busyId === FORM_ID} onPress={save} style={{ flexGrow: 1 }} />
        <Button kind="ghost" label={ar.common.cancel} onPress={() => setOpen(false)} />
      </Row>
    </Card>
  );
}

export const PAYMENT_FORM_ID = FORM_ID;
