import { useState } from "react";
import { TextInput } from "react-native";
import { Row } from "@hessa/ui";
import { ar } from "../../i18n/ar";
import { inputStyle } from "../shared/inputStyle";
import { Section } from "../shared/Section";

/** Arabic-Indic or Persian digits typed on a phone become 0-9. */
const latin = (text: string) => text.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)).replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0)).replace(/\D/g, "");

/** "YYYY-MM-DD", or undefined until all three parts are filled; the rule checks it is a real day. */
const toDate = (d: string, m: string, y: string) => (d && m && y.length === 4 ? `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}` : undefined);

/** Day, month, year: three short number fields, easier on a phone than a calendar. */
export function BirthDateInput({ onChange }: { onChange: (date: string | undefined) => void }) {
  const [parts, setParts] = useState({ d: "", m: "", y: "" });
  const set = (key: "d" | "m" | "y", max: number) => (text: string) => {
    const next = { ...parts, [key]: latin(text).slice(0, max) };
    setParts(next);
    onChange(toDate(next.d, next.m, next.y));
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
