import { err, maskNames, ok, unmaskSearchIntent, unmaskTeacherIntents, type Result, type RosterEntry, type SearchIntent, type TeacherIntent } from "@hessa/domain";
import type { AssistantError, AssistantRepository } from "../../data/repositories";

/**
 * The only way a sentence reaches the assistant's language step: names of the user's own
 * students or children become tokens first, on the phone, and come back after (PRD §22.3).
 */
export async function askTeacher(repo: AssistantRepository, text: string, people: RosterEntry[]): Promise<Result<TeacherIntent[], AssistantError>> {
  const masked = maskNames(text, people);
  const r = await repo.teacher(masked.text);
  return r.ok ? ok(unmaskTeacherIntents(r.value, masked.names)) : err(r.error);
}

export async function askSearch(repo: AssistantRepository, text: string, children: RosterEntry[]): Promise<Result<SearchIntent, AssistantError>> {
  const masked = maskNames(text, children);
  const r = await repo.search(masked.text);
  return r.ok ? ok(unmaskSearchIntent(r.value, masked.names)) : err(r.error);
}
