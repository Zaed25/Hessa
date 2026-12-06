import type { DeclineReason } from "@hessa/domain";
import { Button, Card, Chip, Row, Text } from "@hessa/ui";
import { ar } from "../../i18n/ar";

const REASONS = Object.keys(ar.inbox.reasons) as DeclineReason[];

export function DeclinePanel({ onDecline, onClose }: { onDecline: (reason: DeclineReason) => void; onClose: () => void }) {
  return (
    <Card>
      <Text variant="label">{ar.inbox.declineTitle}</Text>
      <Row wrap>
        {REASONS.map((reason) => (
          <Chip key={reason} label={ar.inbox.reasons[reason]} onPress={() => onDecline(reason)} />
        ))}
      </Row>
      <Button kind="ghost" label={ar.common.cancel} onPress={onClose} />
    </Card>
  );
}
