import { router } from "expo-router";
import { Banner, Button, colors, Text } from "@hessa/ui";
import { useQuery } from "../../data/provider";
import type { Student } from "../../data/types";
import { ar, errorText } from "../../i18n/ar";
import { fill } from "../../lib/format";
import { MoreToggle } from "../shared/MoreToggle";
import { Section } from "../shared/Section";
import { useSave } from "../teacher-setup/useSetup";

/** One tap away, and closed with the reason while a plan, a booking or money is still open. */
export function ArchiveChild({ child, guardianId }: { child: Student; guardianId: string }) {
  const check = useQuery(`archive-check:${child.id}`, (r) => r.students.archiveCheck({ id: child.id, guardianId }));
  const { save, error, busy } = useSave();
  const archive = () => void save(async (r) => {
    const result = await r.students.archive({ id: child.id, guardianId });
    if (result.ok) router.back();
    return result;
  });
  const blocked = check.data && !check.data.ok ? check.data.error : undefined;
  return (
    <MoreToggle label={`⋯ ${ar.child.archiveTitle}`}>
      <Section title={ar.child.archiveTitle}>
        <Text color={colors.muted}>{fill(ar.child.archiveBody, { name: child.name })}</Text>
        {blocked ? <Banner tone="warning" text={errorText(blocked)} /> : null}
        {error ? <Banner tone="danger" text={errorText(error)} /> : null}
        <Button kind="secondary" label={ar.child.archive} disabled={!check.data?.ok} loading={busy} onPress={archive} />
      </Section>
    </MoreToggle>
  );
}
