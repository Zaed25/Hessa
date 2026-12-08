import type { PaymentMethod } from "@hessa/domain";
import { useState } from "react";
import { TextInput } from "react-native";
import { Button, Card, Chip, colors, fonts, radius, Row, space, TAP_MIN } from "@hessa/ui";
import { ar } from "../../i18n/ar";
import { Section } from "../shared/Section";
import type { LedgerAction } from "./useLedger";

const METHODS = Object.keys(ar.ledger.methods) as PaymentMethod[];
const FORM_ID = "payment-form";

export function PaymentForm({ teacherId, studentId, action }: { teacherId: string; studentId: string; action: LedgerAction }) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<PaymentMethod>("cash");
  const value = Number(amount.replace(/[^\d]/g, ""));
  if (!open) return <Button kind="secondary" label={ar.ledger.logPayment} onPress={() => setOpen(true)} />;
  const save = async () => {
    if (await action.run(FORM_ID, (l) => l.logPayment({ teacherId, studentId, amount: value, method }))) {
      setOpen(false);
      setAmount("");
    }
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
