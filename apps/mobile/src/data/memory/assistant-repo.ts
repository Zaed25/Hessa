import { err, ok } from "@hessa/domain";
import type { AssistantRepository } from "../repositories";
import { parseSearchSentence, parseTeacherSentence } from "./assistant-parse";

/** The mockup has no model and no network: it answers at once from the stand-in parser. */
export function assistantRepo(): AssistantRepository {
  return {
    async teacher(text) {
      const intents = parseTeacherSentence(text);
      return intents.length > 0 ? ok(intents) : err("not_understood");
    },
    async search(text) {
      const intent = parseSearchSentence(text);
      return intent ? ok(intent) : err("not_understood");
    },
  };
}
