import { router, type Href } from "expo-router";
import { Button, Card, Text } from "@hessa/ui";
import { useRepos } from "../../data/provider";
import { ar } from "../../i18n/ar";
import { Screen } from "../shared/Screen";

const LINKS: { label: string; href: Href }[] = [
  { label: ar.offerings.title, href: "/offerings" },
  { label: ar.hours.title, href: "/hours" },
  { label: ar.offerings.profile, href: "/setup" },
];

/** "حسابي": where a teacher manages what they offer and when. */
export function AccountScreen() {
  const repos = useRepos();
  const signOut = () => {
    repos.auth.signOut();
    router.replace("/welcome");
  };
  return (
    <Screen>
      <Text variant="title">{ar.offerings.accountTab}</Text>
      <Card>
        {LINKS.map((l) => <Button key={l.label} kind="secondary" label={l.label} onPress={() => router.push(l.href)} />)}
      </Card>
      <Button kind="ghost" label={ar.auth.signOut} onPress={signOut} />
    </Screen>
  );
}
