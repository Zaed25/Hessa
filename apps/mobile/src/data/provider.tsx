import { createContext, useContext, useEffect, useEffectEvent, useState, useSyncExternalStore, type ReactNode } from "react";
import { createMemoryRepositories } from "./memory";
import type { Repositories } from "./repositories";
import type { Session } from "./types";

const created = createMemoryRepositories();
const RepositoriesContext = createContext(created);

export function RepositoriesProvider({ children }: { children: ReactNode }) {
  return <RepositoriesContext.Provider value={created}>{children}</RepositoriesContext.Provider>;
}

export function useRepos(): Repositories {
  return useContext(RepositoriesContext).repos;
}

/** Bumps whenever data changes, so screens reload after any write or clock move. */
function useDataVersion(): number {
  const { store } = useContext(RepositoriesContext);
  return useSyncExternalStore(store.subscribe, store.getVersion, store.getVersion);
}

export interface QueryState<T> {
  data: T | undefined;
  error: unknown;
  loading: boolean;
}

/**
 * Loads data through the repositories. `key` identifies the inputs: when it changes, or
 * when any data changes, the query runs again.
 */
export function useQuery<T>(key: string, load: (repos: Repositories) => Promise<T>): QueryState<T> {
  const repos = useRepos();
  const version = useDataVersion();
  const [state, setState] = useState<QueryState<T> & { key?: string }>({ data: undefined, error: undefined, loading: true });
  const run = useEffectEvent(() => load(repos));

  useEffect(() => {
    let alive = true;
    run().then(
      (data) => alive && setState({ key, data, error: undefined, loading: false }),
      (error: unknown) => alive && setState({ key, data: undefined, error, loading: false }),
    );
    return () => {
      alive = false;
    };
  }, [key, version]);

  // Results for other inputs (e.g. the previous child) are never shown as if they were current.
  if (state.key !== key) return { data: undefined, error: undefined, loading: true };
  return state;
}

/** Stands in for the session while nobody is signed in; it owns no data, so screens show nothing. */
const SIGNED_OUT: Session = { role: "guardian", userId: "" };

/**
 * The demo clock and session, read synchronously for rendering. Both are snapshots from the
 * store, so a sign-in or clock move re-renders even where the compiler memoizes.
 */
export function useDemo() {
  const { store, repos } = useContext(RepositoriesContext);
  const session = useSyncExternalStore(store.subscribe, () => store.state.session, () => store.state.session);
  const now = useSyncExternalStore(store.subscribe, () => store.state.now, () => store.state.now);
  return { now, session: session ?? SIGNED_OUT, signedIn: session !== null, demo: repos.demo };
}
