import { TRIAL_RULES, type Instant } from "@hessa/domain";
import { useState } from "react";
import { Button, Card, Row, Text } from "@hessa/ui";
import { ar } from "../../i18n/ar";
import { QueryGate } from "../shared/QueryGate";
import { SlotPicker } from "../shared/SlotPicker";
import { useTeacherSlots } from "./useInbox";

interface Props {
  teacherId: string;
  studentId: string;
  durationMin: number;
  now: Instant;
  onSend: (options: Instant[]) => void;
  onClose: () => void;
}

/** Pick up to 3 free times to offer instead (PRD 16.3). */
export function CounterPanel({ teacherId, studentId, durationMin, now, onSend, onClose }: Props) {
  const slots = useTeacherSlots({ teacherId, studentId, durationMin, enabled: true });
  const [picked, setPicked] = useState<Instant[]>([]);
  const toggle = (slot: Instant) =>
    setPicked((current) =>
      current.includes(slot)
        ? current.filter((s) => s !== slot)
        : current.length < TRIAL_RULES.maxCounterOptions ? [...current, slot] : current,
    );

  return (
    <Card>
      <Text variant="label">{ar.inbox.counterTitle}</Text>
      <QueryGate query={slots}>{(list) => <SlotPicker slots={list} now={now} selected={picked} onToggle={toggle} />}</QueryGate>
      <Row>
        <Button label={ar.inbox.sendCounter} disabled={picked.length === 0} onPress={() => onSend(picked)} style={{ flex: 1 }} />
        <Button kind="ghost" label={ar.common.cancel} onPress={onClose} />
      </Row>
    </Card>
  );
}
