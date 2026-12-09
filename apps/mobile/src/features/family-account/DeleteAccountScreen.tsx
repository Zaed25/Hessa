import type { DeletionImpact } from "@hessa/domain";
import { isQuietDeletion } from "@hessa/domain";
import { router } from "expo-router";
import { Banner, Button, Card, colors, Text } from "@hessa/ui";
import { useQuery } from "../../data/provider";
import type { Teacher } from "../../data/types";
import { ar, errorText } from "../../i18n/ar";
import { fill, formatMoney, formatNumber } from "../../lib/format";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";
import { useSave } from "../shared/useSave";

/**
 * Deleting a family or student account (PRD §16.11): what changes is shown first,
 * and the red button here is the confirm step itself, the one place red belongs.
 */
export function DeleteAccountScreen() {
  const data = useQuery("delete-impact", async (r) => ({ impact: await r.account.deletionImpact(), teachers: await r.teachers.list() }));
  const { save, busy, error } = useSave();
  const confirm = async () => {
    if (await save((r) => r.account.deleteAccount())) router.replace("/welcome");
  };
  return (
    <Screen
      footer={
        <>
          <Button kind="danger" label={ar.account.deleteYes} loading={busy} onPress={confirm} />
          <Button kind="ghost" label={ar.account.keep} onPress={() => router.back()} />
        </>
      }
    >
      <Text variant="heading">{ar.account.deleteTitle}</Text>
      <QueryGate query={data}>{({ impact, teachers }) => <Impact impact={impact} teachers={teachers} />}</QueryGate>
      <Text color={colors.muted}>{ar.account.deleteForever}</Text>
      {error ? <Banner tone="danger" text={errorText(error)} /> : null}
    </Screen>
  );
}

function Impact({ impact, teachers }: { impact: DeletionImpact; teachers: Teacher[] }) {
  if (isQuietDeletion(impact)) return <Banner tone="success" text={ar.account.deleteQuiet} />;
  const name = (id: string) => teachers.find((t) => t.id === id)?.name ?? "";
  return (
    <Card>
      {impact.plansToEnd > 0 ? (
        <Text>{impact.plansToEnd === 1 ? ar.account.deletePlan : fill(ar.account.deletePlans, { count: formatNumber(impact.plansToEnd) })}</Text>
      ) : null}
      {impact.offersToDecline > 0 ? (
        <Text>{impact.offersToDecline === 1 ? ar.account.deleteOffer : fill(ar.account.deleteOffers, { count: formatNumber(impact.offersToDecline) })}</Text>
      ) : null}
      <Count n={impact.childrenArchived} one={ar.account.deleteChild} many={ar.account.deleteChildren} />
      <Count n={impact.studentsUnlinked} one={ar.account.deleteUnlinkOne} many={ar.account.deleteUnlink} />
      {impact.openBalances.map((b) => (
        <Text key={`${b.teacherId}-${b.studentId}`} variant="label">
          {fill(ar.account.deleteBalance, { teacher: name(b.teacherId), amount: formatMoney(Math.abs(b.balance)) })}
        </Text>
      ))}
      <Text color={colors.muted}>{ar.account.deleteLedger}</Text>
    </Card>
  );
}

/** One line in the preview, singular or with a count, and nothing when zero. */
function Count({ n, one, many }: { n: number; one: string; many: string }) {
  if (n === 0) return null;
  return <Text>{n === 1 ? one : fill(many, { count: formatNumber(n) })}</Text>;
}
