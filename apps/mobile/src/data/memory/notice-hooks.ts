import { familyRecipients, others, type NoticeKind } from "@hessa/domain";
import type { Repositories } from "../repositories";
import type { Session } from "../types";
import type { MemoryStore } from "./store";

/**
 * Round 5b: one place that turns what happened into notices (PRD §8, §17.6), by wrapping
 * the repositories after they succeed. The repositories themselves stay unaware of notices.
 * TODO(backend): the server writes these in the same transaction as the change, then pushes
 * to the phone for the kinds the account left on (حسابي ← الإشعارات).
 */

interface Draft {
  to: string[];
  kind: NoticeKind;
  key: string;
  params?: Record<string, string>;
  href: string;
}

type Ctx = { store: MemoryStore; actor: Session | null };

const succeeded = (r: unknown): r is { ok: true; value: unknown } => typeof r === "object" && r !== null && (r as { ok?: unknown }).ok === true;

function post(store: MemoryStore, actor: Session | null, drafts: Draft[]) {
  const made = drafts.flatMap((d) => others(d.to, actor?.userId).map((to) => ({ ...d, to })));
  if (made.length === 0) return;
  store.update((s) => {
    let seq = Math.max(0, ...s.notices.map((n) => n.seq));
    const added = made.map((d) => ({ id: `n${++seq}`, seq, to: d.to, kind: d.kind, key: d.key, params: d.params ?? {}, href: d.href, at: s.now }));
    return { ...s, notices: [...s.notices, ...added] };
  });
}

/** Wraps one async method: after a success, `make` says who to tell. */
function after<A extends unknown[], R>(store: MemoryStore, fn: (...a: A) => Promise<R>, make: (ctx: Ctx, value: never, args: A) => Draft[]) {
  return async (...args: A): Promise<R> => {
    const actor = store.state.session;
    const result = await fn(...args);
    if (succeeded(result)) post(store, actor, make({ store, actor }, result.value as never, args));
    return result;
  };
}

export const names = (store: MemoryStore) => ({
  child: (id: string) => store.state.students.find((s) => s.id === id)?.name ?? "",
  teacher: (id: string) => store.state.teachers.find((t) => t.id === id)?.name ?? "",
  family: (id: string) => {
    const s = store.state.students.find((x) => x.id === id);
    return s ? familyRecipients({ id: s.id, guardianId: s.guardianId, hasAccount: !!s.phone }) : [];
  },
});

export type Hooks = { after: typeof after; post: typeof post };
export const hooks: Hooks = { after, post };
export type { Ctx, Draft };

/** Applies every notice rule to the repositories (see notice-rules.ts). */
export function withNotices(repos: Repositories, store: MemoryStore, rules: (repos: Repositories, store: MemoryStore) => Partial<Repositories>): Repositories {
  return { ...repos, ...rules(repos, store) };
}
