import { useState } from "react";
import { TextInput } from "react-native";
import { Row } from "@hessa/ui";
import { ar } from "../../i18n/ar";
import { dateFromParts, latinDigits } from "../../lib/digits";
import { inputStyle } from "../shared/inputStyle";
import { Section } from "../shared/Section";

/** Day, month, year: three short number fields, easier on a phone than a calendar. */
export function BirthDateInput({ onChange }: { onChange: (date: string | undefined) => void }) {
  const [parts, setParts] = useState({ d: "", m: "", y: "" });
  const set = (key: "d" | "m" | "y", max: number) => (text: string) => {
    const next = { ...parts, [key]: latinDigits(text).slice(0, max) };
    setParts(next);
    onChange(dateFromParts(next));
  };
  const field = { ...inputStyle, flex: 1, textAlign: "center" as const };
  return (
    <Section title={ar.auth.birthDate}>
      <Row>
        <TextInput value={parts.d} onChangeText={set("d", 2)} keyboardType="number-pad" placeholder={ar.auth.day} accessibilityLabel={ar.auth.day} style={field} />
        <TextInput value={parts.m} onChangeText={set("m", 2)} keyboardType="number-pad" placeholder={ar.auth.month} accessibilityLabel={ar.auth.month} style={field} />
        <TextInput value={parts.y} onChangeText={set("y", 4)} keyboardType="number-pad" placeholder={ar.auth.year} accessibilityLabel={ar.auth.year} style={{ ...field, flex: 2 }} />
      </Row>
    </Section>
  );
}
