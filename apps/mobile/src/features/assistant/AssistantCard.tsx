import type { AssistantPlan, Clarification, RosterEntry } from "@hessa/domain";
import { Banner, Button, Card, Chip, colors, Row, Text } from "@hessa/ui";
import { ar } from "../../i18n/ar";
import { fill } from "../../lib/format";
import { describeAction, describeQuestion, describeSkipped, type WhenOf } from "./describe";
import type { AssistantState } from "./useTeacherAssistant";

interface Props {
  state: AssistantState;
  roster: RosterEntry[];
  /** A name for the "not understood" hint, from the teacher's own students. */
  sampleName: string;
  whenOf: WhenOf;
  onConfirm: () => void;
  onChoose: (said: string, studentId: string) => void;
  onClose: () => void;
}

/** What the assistant understood, waiting for one "ثبّت" (docs/ai-plan.md, decision 2). */
export function AssistantCard({ state, roster, sampleName, whenOf, onConfirm, onChoose, onClose }: Props) {
  const nameOf = (id: string) => roster.find((s) => s.id === id)?.name ?? "";
  switch (state.kind) {
    case "idle":
    case "busy":
      return null;
    case "error":
      return <Banner tone="warning" text={state.code === "not_understood" ? fill(ar.assistant.notUnderstood, { name: sampleName }) : ar.assistant.unavailable} />;
    case "saved":
      return <Saved failed={state.failed} />;
    case "plan":
      return <PlanCard plan={state.plan} nameOf={nameOf} whenOf={whenOf} onConfirm={onConfirm} onChoose={onChoose} onClose={onClose} />;
  }
}

function Saved({ failed }: { failed: string[] }) {
  if (failed.length === 0) return <Banner tone="success" text={ar.assistant.saved} />;
  return <Banner tone="warning" text={`${ar.assistant.savedPartly}\n${failed.join("\n")}`} />;
}

interface PlanProps {
  plan: AssistantPlan;
  nameOf: (id: string) => string;
  whenOf: WhenOf;
  onConfirm: () => void;
  onChoose: (said: string, studentId: string) => void;
  onClose: () => void;
}

function PlanCard({ plan, nameOf, whenOf, onConfirm, onChoose, onClose }: PlanProps) {
  const writes = plan.actions.length > 0;
  return (
    <Card>
      {writes ? <Text variant="heading">{ar.assistant.confirmTitle}</Text> : null}
      {plan.actions.map((a, i) => <Text key={i}>{fill(ar.assistant.bullet, { line: describeAction(a, nameOf, whenOf) })}</Text>)}
      {plan.questions.map((q, i) => <Question key={i} q={q} nameOf={nameOf} onChoose={onChoose} />)}
      {writes && plan.skipped.length > 0 ? (
        <Text color={colors.warning}>{fill(ar.assistant.notSaved, { lines: plan.skipped.map(describeSkipped).join("، ") })}</Text>
      ) : null}
      {writes ? <Button label={ar.assistant.confirm} onPress={onConfirm} /> : null}
      <Button kind="ghost" label={ar.assistant.cancel} onPress={onClose} />
    </Card>
  );
}

function Question({ q, nameOf, onChoose }: { q: Clarification; nameOf: (id: string) => string; onChoose: PlanProps["onChoose"] }) {
  return (
    <>
      <Text color={colors.warning}>{describeQuestion(q, nameOf)}</Text>
      {q.code === "which_student" ? (
        <Row wrap>{q.candidates.map((id) => <Chip key={id} label={nameOf(id)} onPress={() => onChoose(q.name, id)} />)}</Row>
      ) : null}
    </>
  );
}
