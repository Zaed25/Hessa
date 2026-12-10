import { resolveSearchIntent, type ResolvedSearch } from "@hessa/domain";
import { useState } from "react";
import { Banner } from "@hessa/ui";
import { useRepos } from "../../data/provider";
import type { Named } from "../../data/types";
import { ar } from "../../i18n/ar";
import { fill, formatMoney } from "../../lib/format";
import { nameOf } from "../shared/labels";
import { askSearch } from "./ask";
import { AssistantInput } from "./AssistantInput";

const t = ar.assistant.search;

/** What was understood, in the words of the filter chips, so the family can check it. */
function summary(r: ResolvedSearch, ctx: { subjects: Named[]; children: Named[] }): string {
  const f = r.filters;
  const parts = [
    r.subjectId ? nameOf(ctx.subjects, r.subjectId) : undefined,
    r.childId ? nameOf(ctx.children, r.childId) : undefined,
    f.gender === "female" ? t.female : undefined,
    ...(f.modes ?? []).map((m) => ar.modes[m]),
    f.maxPrice ? fill(t.upTo, { price: formatMoney(f.maxPrice) }) : undefined,
    f.verifiedOnly ? t.verified : undefined,
  ];
  return parts.filter(Boolean).join("، ");
}

interface Props {
  subjects: Named[] | undefined;
  children: Named[] | undefined;
  /** Sets the same choices the chips set: nothing is searched behind the family's back. */
  onApply: (r: ResolvedSearch) => void;
}

/** AI-3: "أستاذة فيزياء لسلمى أونلاين حتى ٤٥٠" fills subject, child and filters. */
export function SearchAsk({ subjects = [], children = [], onApply }: Props) {
  const repos = useRepos();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: "brand" | "warning"; text: string }>();
  const ask = async (text: string) => {
    setBusy(true);
    const r = await askSearch(repos.assistant, text, children);
    setBusy(false);
    if (!r.ok) return setMessage({ tone: "warning", text: t.notUnderstood });
    const resolved = resolveSearchIntent(r.value, { subjects, children });
    if (resolved.unknownSubject) return setMessage({ tone: "warning", text: fill(t.unknownSubject, { subject: resolved.unknownSubject }) });
    onApply(resolved);
    setMessage({ tone: "brand", text: fill(t.understood, { parts: summary(resolved, { subjects, children }) }) });
  };
  return (
    <>
      <AssistantInput placeholder={t.placeholder} label={t.label} sendLabel={t.go} quiet busy={busy} onSubmit={ask} />
      {message ? <Banner tone={message.tone} text={message.text} /> : null}
    </>
  );
}
