import { View } from "react-native";
import { Badge, Banner, colors, Row, space, Text, type Tone } from "@hessa/ui";
import type { LedgerRecord, Lesson } from "../../data/types";
import { ar, errorText } from "../../i18n/ar";
import { formatDateTime, formatMoney } from "../../lib/format";
import { EntryActions, reasonText } from "./EntryActions";
import type { LedgerAction } from "./useLedger";

const TONES: Record<LedgerRecord["status"], Tone> = { pending: "warning", confirmed: "neutral", rejected: "neutral", disputed: "danger" };

interface Props {
  entry: LedgerRecord;
  lesson: Lesson | undefined;
  isTeacher: boolean;
  reversed: boolean;
  action: LedgerAction;
}

function entryLabel(entry: LedgerRecord): string {
  return entry.kind === "payment" && entry.method ? `${ar.ledger.kinds.payment} · ${ar.ledger.methods[entry.method]}` : ar.ledger.kinds[entry.kind];
}

const signedMoney = (amount: number) => `${amount > 0 ? "+" : "−"}${formatMoney(Math.abs(amount))}`;

/** One ledger line: what, when, how much, its state, and what the reader can do with it. */
export function EntryRow({ entry, lesson, isTeacher, reversed, action }: Props) {
  const muted = entry.status === "rejected" || reversed;
  const statusLabel = ar.ledger.statuses[entry.status];
  return (
    <View style={{ gap: space.xs, paddingVertical: space.md, borderBottomWidth: 1, borderColor: colors.line, opacity: muted ? 0.55 : 1 }}>
      <Row style={{ justifyContent: "space-between" }}>
        <Text variant="label">{entryLabel(entry)}</Text>
        <Text variant="label" color={entry.amount > 0 ? colors.ink : colors.success}>{signedMoney(entry.amount)}</Text>
      </Row>
      <Row style={{ justifyContent: "space-between" }}>
        <Text variant="caption" color={colors.muted}>{formatDateTime(lesson?.start ?? entry.at)}</Text>
        {statusLabel ? <Badge tone={TONES[entry.status]} label={statusLabel} /> : null}
      </Row>
      <EntryFooter entry={entry} isTeacher={isTeacher} action={action} reversed={reversed} />
    </View>
  );
}

function EntryFooter({ entry, isTeacher, action, reversed }: Omit<Props, "lesson">) {
  const failed = action.error?.id === entry.id ? action.error.code : undefined;
  return (
    <>
      {entry.reason ? <Text variant="caption" color={colors.muted}>{reasonText(entry.reason)}</Text> : null}
      <EntryActions entry={entry} isTeacher={isTeacher} action={action} reversed={reversed} />
      {failed ? <Banner tone="danger" text={errorText(failed)} /> : null}
    </>
  );
}
