import { Redirect } from "expo-router";
import type { ReactNode } from "react";
import { useDemo } from "../../data/provider";
import type { Role } from "../../data/types";

/** Tabs open only for their own kind of person (RequireSignIn has already sent strangers to the door). */
export function SignedIn({ role, children }: { role: Role; children: ReactNode }) {
  const { session, signedIn } = useDemo();
  if (!signedIn) return null;
  if (session.role !== role) return <Redirect href={role === "teacher" ? "/children" : "/day"} />;
  return children;
}
