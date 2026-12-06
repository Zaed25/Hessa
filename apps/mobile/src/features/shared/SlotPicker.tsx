import { toLocal, type Instant } from "@hessa/domain";
import { useState } from "react";
import { ScrollView } from "react-native";
import { Chip, colors, Row, space, Text } from "@hessa/ui";
import { ar } from "../../i18n/ar";
import { formatDayLabel, formatTime } from "../../lib/format";
import { Section } from "./Section";

interface Props {
  slots: Instant[];
  now: Instant;
  selected: Instant[];
  onToggle: (slot: Instant) => void;
  /** Days shown as chips; the rest stay reachable as the horizon grows. */
  maxDays?: number;
}

/** Day chips, then time chips for that day. Used for booking (one pick) and counter-offers (up to 3). */
export function SlotPicker({ slots, now, selected, onToggle, maxDays = 14 }: Props) {
  const days = [...new Set(slots.map((s) => toLocal(s).date))].slice(0, maxDays);
  const [day, setDay] = useState<string>();
  const activeDay = day ?? (selected[0] !== undefined ? toLocal(selected[0]).date : days[0]);
  const times = slots.filter((s) => toLocal(s).date === activeDay);

  return (
    <>
      <Section title={ar.booking.day}>
        {/* One scrolling strip: two weeks of day chips would otherwise fill a phone screen. */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }}>
          {days.map((d) => {
            const first = slots.find((s) => toLocal(s).date === d)!;
            return <Chip key={d} label={formatDayLabel(first, now)} selected={d === activeDay} onPress={() => setDay(d)} />;
          })}
        </ScrollView>
      </Section>
      <Section title={ar.booking.time}>
        {times.length === 0 ? (
          <Text color={colors.muted}>{ar.booking.noTimes}</Text>
        ) : (
          <Row wrap>
            {times.map((t) => (
              <Chip key={t} label={formatTime(t)} selected={selected.includes(t)} onPress={() => onToggle(t)} />
            ))}
          </Row>
        )}
      </Section>
    </>
  );
}
