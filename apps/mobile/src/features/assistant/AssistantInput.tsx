import { useState } from "react";
import { ScrollView, TextInput } from "react-native";
import { Banner, Button, Chip, colors, Row, space, Text } from "@hessa/ui";
import { ar } from "../../i18n/ar";
import { inputStyle } from "../shared/inputStyle";

interface Props {
  placeholder: string;
  label: string;
  sendLabel?: string;
  /** Secondary where the page already has its main button (the note's "احفظ"). */
  quiet?: boolean;
  busy: boolean;
  /** Sentences a first-time user can tap to see what the assistant understands. */
  examples?: string[];
  onSubmit: (text: string) => void;
}

/**
 * One field and one button, like a voice note: say it or type it. The mockup has no speech
 * engine, so the microphone explains that and the typed sentence goes the same way.
 */
export function AssistantInput({ placeholder, label, sendLabel = ar.assistant.send, quiet = false, busy, examples = [], onSubmit }: Props) {
  const [text, setText] = useState("");
  const [micNote, setMicNote] = useState(false);
  const submit = (value: string) => {
    if (!value.trim()) return;
    setText(value);
    onSubmit(value);
  };
  return (
    <>
      {micNote ? <Banner tone="neutral" text={ar.assistant.micSoon} /> : null}
      {examples.length > 0 && !text ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm, alignItems: "center" }}>
          <Text variant="caption" color={colors.muted}>{ar.assistant.examples}</Text>
          {examples.map((e) => <Chip key={e} label={e} onPress={() => submit(e)} />)}
        </ScrollView>
      ) : null}
      <Row>
        <Button kind="secondary" compact label={ar.assistant.micButton} accessibilityLabel={ar.assistant.mic} onPress={() => setMicNote((v) => !v)} />
        <TextInput
          value={text}
          onChangeText={setText}
          onSubmitEditing={() => submit(text)}
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
          accessibilityLabel={label}
          returnKeyType="send"
          style={[inputStyle, { flex: 1 }]}
        />
        <Button compact kind={quiet ? "secondary" : "primary"} label={sendLabel} loading={busy} disabled={!text.trim()} onPress={() => submit(text)} />
      </Row>
    </>
  );
}
