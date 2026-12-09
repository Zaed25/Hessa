import { tierStatus } from "@hessa/domain";
import { Linking } from "react-native";
import { Banner, Button, Card, colors, Text } from "@hessa/ui";
import { useDemo, useQuery } from "../../data/provider";
import { ar } from "../../i18n/ar";
import { fill, formatNumber } from "../../lib/format";
import { SUPPORT_WHATSAPP } from "../../lib/support";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";

/**
 * T13 باقتي (PRD H-P3, §19.8 item 8): where the teacher stands and what their tier has.
 * No prices and no upgrade in the app; the one button is "اتصل فينا".
 */
export function TierScreen() {
  const { session } = useDemo();
  const me = session?.userId ?? "";
  const data = useQuery(`tier:${me}`, async (r) => {
    const teacher = (await r.teachers.list()).find((t) => t.id === me);
    return teacher ? tierStatus({ tier: teacher.tier, activePlanStudents: await r.lessons.activePlanStudents(me) }) : undefined;
  });
  return (
    <Screen footer={<Button label={ar.myProfile.contact} onPress={() => void Linking.openURL(SUPPORT_WHATSAPP)} />}>
      <QueryGate query={data}>
        {(s) => !s ? <Banner tone="danger" text={ar.teacher.notFound} /> : (
          <>
            <Card>
              <Text variant="heading">{s.tier === "pro" ? ar.myProfile.pro : ar.myProfile.free}</Text>
              <Text>{s.limit === undefined
                ? fill(ar.myProfile.usedPro, { used: formatNumber(s.used) })
                : fill(ar.myProfile.usedOf, { used: formatNumber(s.used), limit: formatNumber(s.limit) })}</Text>
            </Card>
            {s.atLimit ? <Banner tone="warning" text={ar.myProfile.atLimit} /> : s.nearLimit ? <Banner tone="neutral" text={ar.myProfile.near} /> : null}
            <Card>
              <Text variant="label">{ar.myProfile.includes}</Text>
              {(s.tier === "pro" ? ar.myProfile.proHas : ar.myProfile.freeHas).map((line) => <Text key={line}>{`• ${line}`}</Text>)}
            </Card>
            <Text color={colors.muted}>{ar.myProfile.contactNote}</Text>
          </>
        )}
      </QueryGate>
    </Screen>
  );
}
