import { Button, Card, Row, Text } from "@hessa/ui";
import { useQuery } from "../../data/provider";
import { ar } from "../../i18n/ar";
import { MoreToggle } from "../shared/MoreToggle";
import { useSave } from "../teacher-setup/useSetup";

/** Archived children, closed by default, each with "رجّعو". Shown only when there are some. */
export function ArchivedChildren({ guardianId }: { guardianId: string }) {
  const list = useQuery(`archived:${guardianId}`, (r) => r.students.archived(guardianId));
  const { save, busy } = useSave();
  if (!list.data?.length) return null;
  return (
    <MoreToggle label={ar.child.archivedList}>
      {list.data.map((c) => (
        <Card key={c.id}>
          <Row style={{ justifyContent: "space-between", alignItems: "center" }}>
            <Text>{c.name}</Text>
            <Button compact kind="secondary" label={ar.child.restore} accessibilityLabel={`${ar.child.restore} · ${c.name}`} loading={busy} onPress={() => void save((r) => r.students.restore({ id: c.id, guardianId }))} />
          </Row>
        </Card>
      ))}
    </MoreToggle>
  );
}
