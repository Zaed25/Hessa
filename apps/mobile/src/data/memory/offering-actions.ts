import { err, offeringImpact, ok, plansToReprice, validateOffering, type Result } from "@hessa/domain";
import type { PlanRepository, TeacherRepository } from "../repositories";
import type { Offering } from "../types";
import type { MemoryStore } from "./store";

type Actions = Pick<TeacherRepository, "updateOffering" | "setOfferingPaused" | "offeringImpact" | "repricePlans">;

/** T9 on one teacher's own subjects. Plans are only touched through the plan price change. */
export function offeringActions(store: MemoryStore, deps: { isMe: (id: string) => boolean; plans: PlanRepository }): Actions {
  const mine = (teacherId: string, id: string) =>
    deps.isMe(teacherId) ? store.state.offerings.find((o) => o.id === id && o.teacherId === teacherId) : undefined;
  const save = (offering: Offering): Result<Offering, never> => {
    store.update((s) => ({ ...s, offerings: s.offerings.map((o) => (o.id === offering.id ? offering : o)) }));
    return ok(offering);
  };
  return {
    updateOffering: async ({ teacherId, id, ...draft }) => {
      const current = mine(teacherId, id);
      if (!current) return err("not_found");
      const checked = validateOffering(draft);
      return checked.ok ? save({ ...current, ...checked.value }) : checked;
    },
    setOfferingPaused: async ({ teacherId, id, paused }) => {
      const current = mine(teacherId, id);
      return current ? save({ ...current, paused }) : err("not_found");
    },
    offeringImpact: async ({ teacherId, id }) =>
      mine(teacherId, id) ? offeringImpact({ offeringId: id, plans: store.state.plans, requests: store.state.trials }) : { plans: 0, openRequests: 0 },
    repricePlans: async ({ teacherId, id, price, effectiveFrom }) => {
      if (!mine(teacherId, id)) return err("not_found");
      let changed = 0;
      for (const plan of plansToReprice(id, store.state.plans)) {
        const result = await deps.plans.changePrice({ id: plan.id, price, effectiveFrom });
        if (!result.ok) return result;
        changed += 1;
      }
      return ok(changed);
    },
  };
}
