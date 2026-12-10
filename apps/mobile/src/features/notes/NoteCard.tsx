import { Badge, Card, colors, Row, Text, type Tone } from "@hessa/ui";
import type { NoteRating, ProgressNote } from "../../data/types";
import { ar } from "../../i18n/ar";
import { fill, formatDateTime } from "../../lib/format";

const TONES: Record<NoteRating, Tone> = { excellent: "success", good: "brand", needs_work: "warning" };

export function NoteCard({ note, subtitle }: { note: ProgressNote; subtitle?: string }) {
  return (
    <Card>
      <Row style={{ justifyContent: "space-between" }}>
        <Text variant="caption" color={colors.muted}>{formatDateTime(note.at)}</Text>
        {note.rating ? <Badge tone={TONES[note.rating]} label={ar.note.ratings[note.rating]} /> : null}
      </Row>
      {subtitle ? <Text variant="caption" color={colors.muted}>{subtitle}</Text> : null}
      <Text variant="label">{note.covered}</Text>
      {note.homework ? <Text>{fill(ar.note.homeworkLine, { text: note.homework })}</Text> : null}
    </Card>
  );
}
