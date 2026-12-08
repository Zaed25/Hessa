import { router } from "expo-router";
import { Banner, Button, Card } from "@hessa/ui";
import { useQuery } from "../../data/provider";
import { ar } from "../../i18n/ar";

/** Until setup is done the teacher is hidden from search: say so where they look first. */
export function SetupBanner({ teacherId }: { teacherId: string }) {
  const missing = useQuery(`setup-missing:${teacherId}`, (r) => r.teachers.setupMissing(teacherId));
  if (!missing.data?.length) return null;
  return (
    <Card>
      <Banner tone="warning" text={ar.setup.banner} />
      <Button label={ar.setup.finish} onPress={() => router.push("/setup")} />
    </Card>
  );
}
