import type { Repositories } from "../repositories";
import { authRepo } from "./auth-repo";
import { inviteRepo } from "./invite-repo";
import { ledgerRepo } from "./ledger-repo";
import { lessonRepo } from "./lesson-repo";
import { noteRepo } from "./note-repo";
import { availabilityRepo, catalogRepo, demoRepo, platformRepo } from "./simple-repos";
import { studentRepo } from "./student-repo";
import { teacherRepo } from "./teacher-repo";
import { MemoryStore } from "./store";
import { planRepo } from "./plan-repo";
import { trialRepo } from "./trial-repo";
import { accountRepo } from "./account-repo";

export function createMemoryRepositories(): { repos: Repositories; store: MemoryStore } {
  const store = new MemoryStore();
  const plans = planRepo(store);
  const ledger = ledgerRepo(store);
  return {
    store,
    repos: {
      auth: authRepo(store),
      catalog: catalogRepo(store),
      teachers: teacherRepo(store, plans),
      availability: availabilityRepo(store),
      students: studentRepo(store, ledger),
      invites: inviteRepo(store),
      lessons: lessonRepo(store),
      trials: trialRepo(store),
      plans,
      ledger,
      notes: noteRepo(store),
      platform: platformRepo(store),
      account: accountRepo(store, { plans, ledger }),
      demo: demoRepo(store),
    },
  };
}
