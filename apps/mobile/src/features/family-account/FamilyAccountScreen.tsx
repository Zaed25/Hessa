import { NOTICE_KINDS } from "@hessa/domain";
import { router } from "expo-router";
import { Card, colors, EmptyState } from "@hessa/ui";
import { useRepos } from "../../data/provider";
import type { MyAccount } from "../../data/repositories";
import { ar } from "../../i18n/ar";
import { ListRow, QuietLink } from "../shared/ListRow";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";
import { useMyAccount } from "./useMyAccount";

/**
 * "حسابي" for a family or a student (round 5a, PRD G15): a settings list with no main button.
 * Signing out and deleting sit apart and quiet at the end; deleting opens a preview first.
 */
export function FamilyAccountScreen() {
  const me = useMyAccount();
  const repos = useRepos();
  const signOut = () => {
    repos.auth.signOut();
    router.replace("/welcome");
  };
  return (
    <Screen>
      <QueryGate query={me}>{(account) => (account ? <Settings account={account} /> : <EmptyState title={ar.common.loadError} />)}</QueryGate>
      <QuietLink label={ar.auth.signOut} onPress={signOut} />
      <QuietLink label={ar.account.delete} color={colors.danger} onPress={() => router.push("/account/delete")} />
    </Screen>
  );
}

function Settings({ account }: { account: MyAccount }) {
  const allOn = NOTICE_KINDS.every((k) => account.prefs[k]);
  return (
    <Card style={{ paddingVertical: 0, gap: 0 }}>
      <ListRow first label={ar.account.name} value={account.name} onPress={() => router.push("/account/name")} />
      {account.role === "student" ? <ListRow label={ar.student.myGuardian} onPress={() => router.push("/my-guardian")} /> : null}
      <ListRow label={ar.account.notices} value={allOn ? ar.account.on : ar.account.someOff} onPress={() => router.push("/account/notices")} />
    </Card>
  );
}
