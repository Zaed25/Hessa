import { router } from "expo-router";
import { Button, Card, Chip, colors, Row, Text } from "@hessa/ui";
import { useDemo, useRepos } from "../../data/provider";
import type { Session } from "../../data/types";
import { ar } from "../../i18n/ar";
import { fill, formatDateTime } from "../../lib/format";
import { Screen } from "../shared/Screen";
import { Section } from "../shared/Section";
import { PendingLinks } from "./PendingLinks";
import { PlatformSettings } from "./PlatformSettings";

const PEOPLE: { label: string; session: Session; home: "/children" | "/day" }[] = [
  { label: ar.demo.guardian, session: { role: "guardian", userId: "g-rana" }, home: "/children" },
  { label: ar.demo.teacher, session: { role: "teacher", userId: "t-samer" }, home: "/day" },
];

const STEPS = [
  { label: ar.demo.plus1h, minutes: 60 },
  { label: ar.demo.plus3h, minutes: 180 },
  { label: ar.demo.plus12h, minutes: 720 },
  { label: ar.demo.plus1d, minutes: 1440 },
];

/** Close the panel first so the other person's screen is not left underneath it. */
function switchTo(person: (typeof PEOPLE)[number], setSession: (s: Session) => void) {
  setSession(person.session);
  if (router.canDismiss()) router.dismissAll();
  router.replace(person.home);
}

function signOut(signOutNow: () => void) {
  signOutNow();
  if (router.canDismiss()) router.dismissAll();
  router.replace("/welcome");
}

/** Mockup-only: switch who is using the app and move the clock to see deadlines play out. */
export function DemoScreen() {
  const { now, session, demo } = useDemo();
  const repos = useRepos();
  return (
    <Screen>
      <Text variant="title">{ar.demo.title}</Text>
      <Text color={colors.muted}>{ar.demo.hint}</Text>
      <Card>
        <Text variant="label">{fill(ar.demo.now, { time: formatDateTime(now) })}</Text>
        <Section title={ar.demo.advance}>
          <Row wrap>
            {STEPS.map((step) => <Chip key={step.minutes} label={step.label} onPress={() => demo.advance(step.minutes)} />)}
          </Row>
        </Section>
      </Card>
      <Section title={ar.demo.who}>
        {PEOPLE.map((person) => (
          <Chip
            key={person.session.userId}
            label={person.label}
            selected={person.session.userId === session.userId}
            onPress={() => switchTo(person, demo.setSession)}
          />
        ))}
      </Section>
      <PendingLinks />
      <PlatformSettings />
      <Button kind="secondary" label={ar.auth.signOut} onPress={() => signOut(repos.auth.signOut)} />
      <Button kind="danger" label={ar.demo.reset} onPress={() => demo.reset()} />
    </Screen>
  );
}
