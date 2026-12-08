import { useState, type ReactNode } from "react";
import { Button } from "@hessa/ui";
import { ar } from "../../i18n/ar";

/**
 * Keeps rarely used or risky actions one tap away instead of on every card (PRD §19.7).
 * `label` names what opens, e.g. "⋯ تعديل الخطة".
 */
export function MoreToggle({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const spoken = label.replace("⋯", "").trim();
  if (!open) return <Button compact kind="ghost" label={label} accessibilityLabel={spoken} accessibilityState={{ expanded: false }} onPress={() => setOpen(true)} />;
  return (
    <>
      {children}
      <Button compact kind="ghost" label={ar.common.less} accessibilityState={{ expanded: true }} onPress={() => setOpen(false)} />
    </>
  );
}
