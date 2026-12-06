import type { Repositories } from "../repositories";
import { availabilityRepo, catalogRepo, demoRepo, lessonRepo, studentRepo, teacherRepo } from "./simple-repos";
import { MemoryStore } from "./store";
import { planRepo } from "./plan-repo";
import { trialRepo } from "./trial-repo";

export function createMemoryRepositories(): { repos: Repositories; store: MemoryStore } {
  const store = new MemoryStore();
  return {
    store,
    repos: {
      catalog: catalogRepo(store),
      teachers: teacherRepo(store),
      availability: availabilityRepo(store),
      students: studentRepo(store),
      lessons: lessonRepo(store),
      trials: trialRepo(store),
      plans: planRepo(store),
      demo: demoRepo(store),
    },
  };
}
