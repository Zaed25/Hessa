import type { Account, AccountRole, NewAccount } from "@hessa/domain";
import { router } from "expo-router";
import { useState } from "react";
import { useRepos } from "../../data/provider";
import type { Session } from "../../data/types";
import { homeOf } from "./paths";

export type Step = "phone" | "code" | "choose" | "new";

/** The G1 steps: number → code → (pick an account | sign up). */
export function useSignIn(next?: string) {
  const repos = useRepos();
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  async function run<T>(work: () => Promise<{ ok: true; value: T } | { ok: false; error: string }>, then: (value: T) => void) {
    setBusy(true);
    setError(undefined);
    const result = await work();
    setBusy(false);
    if (result.ok) then(result.value);
    else setError(result.error);
  }
  const land = (session: Session) => router.replace(homeOf(session, next));

  return {
    step, phone, accounts, error, busy,
    sendCode: (typed: string) => run(() => repos.auth.requestCode(typed), (saved) => { setPhone(saved); setStep("code"); }),
    verify: (code: string) => run(() => repos.auth.verify({ phone, code }), (found) => {
      setAccounts(found);
      if (found.length === 1) void run(() => repos.auth.signIn({ phone, accountId: found[0]!.id }), land);
      else setStep(found.length === 0 ? "new" : "choose");
    }),
    choose: (accountId: string) => run(() => repos.auth.signIn({ phone, accountId }), land),
    // A new teacher always starts with setup: without it nothing else of theirs works yet.
    signUp: (input: NewAccount) => run(() => repos.auth.signUp({ ...input, phone }), (s) => router.replace(homeOf(s, s.role === "teacher" ? "/setup" : next))),
    back: () => { setError(undefined); setStep("phone"); },
  };
}

export type SignIn = ReturnType<typeof useSignIn>;
export type { AccountRole };
