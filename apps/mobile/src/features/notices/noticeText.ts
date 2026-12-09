import type { Notice } from "@hessa/domain";
import { ar } from "../../i18n/ar";
import { fill, formatDateTime } from "../../lib/format";

/** A notice's words, from its key; `when` is stored as an instant and shown as a date and time. */
export function noticeText(n: Pick<Notice, "key" | "params">): string | undefined {
  const template = ar.notices.keys[n.key];
  if (!template) return undefined;
  const params = n.params.when ? { ...n.params, when: formatDateTime(Number(n.params.when)) } : n.params;
  return fill(template, params);
}
