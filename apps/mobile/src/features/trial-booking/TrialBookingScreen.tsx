import type { Instant } from "@hessa/domain";
import { router } from "expo-router";
import { useState } from "react";
import { TextInput } from "react-native";
import { Banner, Button, Chip, colors, fonts, radius, Row, space, Text } from "@hessa/ui";
import { actorOf } from "../../data/actor";
import { useDemo } from "../../data/provider";
import type { Mode } from "../../data/types";
import { ar, errorText } from "../../i18n/ar";
import { fill } from "../../lib/format";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";
import { Section } from "../shared/Section";
import { SlotPicker } from "../shared/SlotPicker";
import { BookingSummary } from "./BookingSummary";
import { PlacePicker } from "./PlacePicker";
import { useBookingData, useSendTrial } from "./useTrialBooking";

export function TrialBookingScreen({ teacherId, childId }: { teacherId: string; childId?: string }) {
  const { session, now } = useDemo();
  const [pickedChild, setPickedChild] = useState(childId);
  const data = useBookingData({ teacherId, guardianId: session.userId, childId: pickedChild });
  const [start, setStart] = useState<Instant>();
  const [message, setMessage] = useState("");
  const [pickedMode, setPickedMode] = useState<Mode>();
  const { send, sending, error } = useSendTrial();

  return (
    <QueryGate query={data}>
      {(booking) => {
        if (!booking) return <Banner tone="danger" text={ar.teacher.notFound} />;
        const { teacher, offering, modes, children, child, slots, blockedBy } = booking;
        const mode: Mode = pickedMode && modes.includes(pickedMode) ? pickedMode : modes[0]!;
        const submit = async () => {
          if (start === undefined) return;
          const sent = await send({ actor: actorOf(session), studentId: child.id, offering, mode, start, message });
          if (sent) router.replace("/requests");
        };
        return (
          <Screen footer={<Button label={ar.booking.send} loading={sending} disabled={start === undefined || !!blockedBy} onPress={submit} />}>
            <Text variant="title">{fill(ar.booking.title, { name: teacher.name })}</Text>
            <Section title={ar.booking.child}>
              <Row wrap>
                {children.map((c) => (
                  <Chip key={c.id} label={c.name} selected={c.id === child.id} onPress={() => { setPickedChild(c.id); setStart(undefined); }} />
                ))}
              </Row>
            </Section>
            <PlacePicker modes={modes} mode={mode} onPick={setPickedMode} />
            {blockedBy ? <Banner tone="warning" text={errorText(blockedBy)} /> : null}
            <SlotPicker slots={slots} now={now} selected={start === undefined ? [] : [start]} onToggle={setStart} />
            <Section title={ar.booking.message}>
              <TextInput
                value={message}
                onChangeText={setMessage}
                accessibilityLabel={ar.booking.message}
                placeholder={ar.booking.messageHint}
                placeholderTextColor={colors.muted}
                multiline
                maxLength={300}
                style={{ minHeight: 88, borderWidth: 1, borderColor: colors.line, borderRadius: radius.control, padding: space.md, backgroundColor: colors.surface, fontFamily: fonts.regular, fontSize: 16, textAlignVertical: "top" }}
              />
            </Section>
            <BookingSummary offering={offering} policy={teacher.policy} start={start} />
            {error ? <Banner tone="danger" text={errorText(error)} /> : null}
          </Screen>
        );
      }}
    </QueryGate>
  );
}
