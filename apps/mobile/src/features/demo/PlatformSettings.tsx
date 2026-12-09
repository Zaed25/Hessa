import type { StudentPolicy } from "@hessa/domain";
import { Card, Chip, colors, Row, Text } from "@hessa/ui";
import { useQuery } from "../../data/provider";
import { ar } from "../../i18n/ar";
import { useSave } from "../shared/useSave";

/** The two round-4 rules the Hessa team sets; the admin control panel takes this over later. */
export function PlatformSettings() {
  const policy = useQuery("platform-policy", (r) => r.platform.policy());
  const { save } = useSave();
  const p = policy.data;
  if (!p) return null;
  const set = (patch: Partial<StudentPolicy>) => void save(async (r) => ({ ok: true as const, value: await r.platform.setPolicy({ ...p, ...patch }) }));
  const t = ar.demo.platform;
  return (
    <Card>
      <Text variant="heading">{t.title}</Text>
      <Text variant="caption" color={colors.muted}>{t.hint}</Text>
      <Text variant="label">{t.guardianLink}</Text>
      <Row wrap>
        <Chip label={t.beforeBooking} selected={p.guardianLink === "before_booking"} onPress={() => set({ guardianLink: "before_booking" })} />
        <Chip label={t.optional} selected={p.guardianLink === "optional"} onPress={() => set({ guardianLink: "optional" })} />
      </Row>
      <Text variant="label">{t.homeVisit}</Text>
      <Row wrap>
        <Chip label={t.guardianApproves} selected={p.homeVisitApproval === "guardian"} onPress={() => set({ homeVisitApproval: "guardian" })} />
        <Chip label={t.guardianTold} selected={p.homeVisitApproval === "none"} onPress={() => set({ homeVisitApproval: "none" })} />
      </Row>
    </Card>
  );
}
