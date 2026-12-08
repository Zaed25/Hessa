import { router } from "expo-router";
import { Chip, Row } from "@hessa/ui";
import { useQuery } from "../../data/provider";
import { ar } from "../../i18n/ar";
import { fill } from "../../lib/format";
import { Section } from "../shared/Section";

/** Mockup only: opens a teacher's link as if the guardian tapped it in a message. */
export function PendingLinks() {
  const data = useQuery("demo-links", async (repos) => {
    const invites = await repos.invites.pending();
    const students = await Promise.all(invites.map((i) => repos.students.get(i.studentId)));
    return invites.map((i, n) => ({ code: i.code, child: students[n]?.name ?? "" }));
  });
  if (!data.data?.length) return null;
  const open = (code: string) => {
    if (router.canDismiss()) router.dismissAll();
    router.push({ pathname: "/join/[code]", params: { code } });
  };
  return (
    <Section title={ar.invite.demoLinks}>
      <Row wrap>{data.data.map((l) => <Chip key={l.code} label={fill(ar.invite.demoOpen, { child: l.child })} onPress={() => open(l.code)} />)}</Row>
    </Section>
  );
}
