import { canStudentBook } from "@hessa/domain";
import { router } from "expo-router";
import { Banner, Button, Card } from "@hessa/ui";
import { useDemo } from "../../data/provider";
import { ar } from "../../i18n/ar";
import { fill } from "../../lib/format";
import { useStudentAccount } from "./useStudentAccount";

/** On a student's screens: a minor who must link a guardian before booking is told so up front. */
export function LinkGuardianBanner() {
  const { session } = useDemo();
  const me = useStudentAccount();
  const account = me.data;
  if (session.role !== "student" || !account || account.guardian) return null;
  const open = () => router.push("/my-guardian");
  const allowed = canStudentBook({ student: { ageBand: account.ageBand, guardianId: account.student.guardianId }, policy: account.policy });
  // Linking is optional for this student: one quiet way in, no warning.
  if (allowed.ok) return <Button compact kind="ghost" label={ar.student.myGuardian} onPress={open} />;
  return (
    <Card>
      <Banner tone="warning" text={account.waiting ? fill(ar.student.waiting, { phone: account.waiting.guardianPhone }) : ar.student.linkRequired} />
      <Button kind="secondary" label={ar.student.myGuardian} onPress={open} />
    </Card>
  );
}
