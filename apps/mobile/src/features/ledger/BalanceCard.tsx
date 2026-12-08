import type { LedgerSummary } from "@hessa/domain";
import { Card, colors, Text } from "@hessa/ui";
import { ar } from "../../i18n/ar";
import { fill, formatMoney } from "../../lib/format";

/** "What's left" in big type, with what was charged and paid under it (PRD §19.2). */
export function BalanceCard({ summary, isTeacher }: { summary: LedgerSummary; isTeacher: boolean }) {
  const amount = formatMoney(Math.abs(summary.balance));
  const headline =
    summary.balance === 0 ? ar.ledger.settled
      : summary.balance > 0 ? fill(isTeacher ? ar.ledger.owesTeacher : ar.ledger.owes, { amount })
      : fill(isTeacher ? ar.ledger.creditTeacher : ar.ledger.credit, { amount });
  return (
    <Card>
      <Text variant="title" color={summary.balance > 0 ? colors.brand800 : colors.success}>{headline}</Text>
      <Text color={colors.muted}>{fill(ar.ledger.totals, { charged: formatMoney(summary.charged), paid: formatMoney(summary.paid) })}</Text>
      {summary.pendingPayments > 0 ? <Text color={colors.warning}>{fill(ar.ledger.pending, { amount: formatMoney(summary.pendingPayments) })}</Text> : null}
      {summary.disputed > 0 ? <Text color={colors.danger}>{fill(ar.ledger.disputed, { amount: formatMoney(summary.disputed) })}</Text> : null}
      <Text variant="caption" color={colors.muted}>{ar.ledger.note}</Text>
    </Card>
  );
}
