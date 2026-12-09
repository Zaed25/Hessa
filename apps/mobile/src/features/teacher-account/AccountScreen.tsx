import { router, type Href } from "expo-router";
import { Card } from "@hessa/ui";
import { useRepos } from "../../data/provider";
import { ar } from "../../i18n/ar";
import { ListRow, QuietLink } from "../shared/ListRow";
import { Screen } from "../shared/Screen";

const LINKS: { label: string; href: Href }[] = [
  { label: ar.income.title, href: "/income" },
  { label: ar.offerings.title, href: "/offerings" },
  { label: ar.hours.title, href: "/hours" },
  { label: ar.offerings.profile, href: "/setup" },
  { label: ar.myProfile.previewLink, href: "/my-profile" },
  { label: ar.myProfile.tierTitle, href: "/tier" },
];

/**
 * "حسابي": where a teacher manages what they offer and when.
 * A settings list, not a stack of buttons: nothing here is the page's main action,
 * and signing out sits apart, quiet, at the end.
 */
export function AccountScreen() {
  const repos = useRepos();
  const signOut = () => {
    repos.auth.signOut();
    router.replace("/welcome");
  };
  return (
    <Screen>
      <Card style={{ paddingVertical: 0, gap: 0 }}>
        {LINKS.map((l, i) => <ListRow key={l.label} label={l.label} first={i === 0} onPress={() => router.push(l.href)} />)}
      </Card>
      <QuietLink label={ar.auth.signOut} onPress={signOut} />
    </Screen>
  );
}
