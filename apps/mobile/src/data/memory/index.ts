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
import { noticeRepo } from "./notice-repo";
import { reviewRepo } from "./review-repo";
import { assistantRepo } from "./assistant-repo";
import { withNotices } from "./notice-hooks";
import { noticeRules } from "./notice-rules-lessons";

export function createMemoryRepositories(): { repos: Repositories; store: MemoryStore } {
  const store = new MemoryStore();
  const plans = planRepo(store);
  const ledger = ledgerRepo(store);
  const plain: Repositories = {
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
    notices: noticeRepo(store),
    reviews: reviewRepo(store),
    assistant: assistantRepo(),
    demo: demoRepo(store),
  };
  // Notices are written by one layer over the repositories (round 5b), not inside each one.
  return { store, repos: withNotices(plain, store, noticeRules) };
}
