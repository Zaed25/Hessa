import type { NoticeKind } from "../account/settings";
import type { Instant } from "../time/units";

/**
 * One line on the notices page ("الأخبار", round 5b). The text is a translation key plus
 * values, so the words stay in the translation files and a notice reads right in any language.
 */
export interface Notice {
  id: string;
  /** The account that sees it: a guardian, a student, or a teacher. */
  to: string;
  kind: NoticeKind;
  key: string;
  params: Record<string, string>;
  /** Where tapping it goes. */
  href: string;
  at: Instant;
  /** Order of writing. Several notices can share a time (one action tells several people, or
   * the demo clock stands still), so "unread" goes by this, not by `at`. */
  seq: number;
}

/**
 * Who on the family side hears about a student (CLAUDE.md, PRD §20):
 * a linked guardian always; the student too when they have their own account.
 * A minor's news never reaches the minor alone while a guardian is linked.
 */
export function familyRecipients(student: { id: string; guardianId: string; hasAccount: boolean }): string[] {
  const to: string[] = [];
  if (student.guardianId) to.push(student.guardianId);
  if (student.hasAccount) to.push(student.id);
  return to;
}

/** Everyone but the person who did it: you don't get news of your own action. */
export const others = (to: string[], actorId: string | undefined) => to.filter((id) => id !== actorId);

/** New since the account last opened the page: written after the last one it saw. */
export function unreadCount(notices: Pick<Notice, "seq">[], lastSeenSeq: number | undefined): number {
  return notices.filter((n) => lastSeenSeq === undefined || n.seq > lastSeenSeq).length;
}

/** Newest first; the page shows the most recent 50 (older ones are still kept). */
export const NOTICE_PAGE = 50;
/** Newest written first, so the unread ones are exactly the first `unreadCount`. */
export function noticesForPage<T extends Pick<Notice, "seq">>(notices: T[]): T[] {
  return [...notices].sort((a, b) => b.seq - a.seq).slice(0, NOTICE_PAGE);
}
