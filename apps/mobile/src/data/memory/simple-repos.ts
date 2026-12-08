import { computeFreeSlots, MINUTE_MS } from "@hessa/domain";
import type {
  AvailabilityRepository,
  CatalogRepository,
  DemoRepository,
  PlatformRepository,
} from "../repositories";
import { syncPlans } from "./plan-sync";
import { slotQuery } from "./slot-query";
import type { MemoryStore } from "./store";

export function catalogRepo(store: MemoryStore): CatalogRepository {
  return {
    subjects: async () => store.state.subjects,
    grades: async () => store.state.grades,
    areas: async () => store.state.areas,
  };
}

export function availabilityRepo(store: MemoryStore): AvailabilityRepository {
  return {
    freeSlots: async (input) => {
      const query = slotQuery(store.state, input);
      return query ? computeFreeSlots(query) : [];
    },
  };
}

export function platformRepo(store: MemoryStore): PlatformRepository {
  return {
    policy: async () => store.state.policy,
    setPolicy: async (policy) => {
      store.update((s) => ({ ...s, policy }));
      return policy;
    },
  };
}

export function demoRepo(store: MemoryStore): DemoRepository {
  return {
    session: () => store.state.session,
    setSession: (session) => store.update((s) => ({ ...s, session })),
    now: () => store.state.now,
    advance: (minutes) => store.update((s) => syncPlans({ ...s, now: s.now + minutes * MINUTE_MS })),
    reset: () => store.reset(),
  };
}
