import { useState } from "react";
import { Banner } from "@hessa/ui";
import { useRepos } from "../../data/provider";
import { ar } from "../../i18n/ar";
import { Section } from "../shared/Section";
import { askTeacher } from "./ask";
import { AssistantInput } from "./AssistantInput";

/**
 * AI-2b: the note in one sentence ("أخذنا المعادلات، والواجب تمارين الصفحة ٤٠"). It fills the
 * form below; the teacher still saves it, so the form is the confirmation (strategy habit 3).
 */
interface Props {
  people: { id: string; name: string }[];
  onFill: (note: { covered: string; homework: string }) => void;
}

export function QuickNote({ people, onFill }: Props) {
  const repos = useRepos();
  const [busy, setBusy] = useState(false);
  const [missed, setMissed] = useState(false);
  const understand = async (text: string) => {
    setBusy(true);
    const r = await askTeacher(repos.assistant, text, people);
    setBusy(false);
    const note = r.ok ? r.value.find((i) => i.kind === "note") : undefined;
    setMissed(!note);
    if (note) onFill({ covered: note.covered, homework: note.homework ?? "" });
  };
  return (
    <Section title={ar.assistant.note.quick}>
      <AssistantInput placeholder={ar.assistant.note.quickPlaceholder} label={ar.assistant.note.quick} sendLabel={ar.assistant.note.fill} quiet busy={busy} onSubmit={understand} />
      {missed ? <Banner tone="warning" text={ar.assistant.note.notUnderstood} /> : null}
    </Section>
  );
}
