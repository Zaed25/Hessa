import { noticesForPage, unreadCount } from "@hessa/domain";
import type { NoticeRepository } from "../repositories";
import type { MemoryStore } from "./store";

/** Reads only the signed-in account's notices; no id comes from the screen. */
export function noticeRepo(store: MemoryStore): NoticeRepository {
  const mine = () => {
    const me = store.state.session?.userId;
    return me ? store.state.notices.filter((n) => n.to === me) : [];
  };
  return {
    mine: async () => noticesForPage(mine()),
    unread: async () => {
      const me = store.state.session?.userId;
      return me ? unreadCount(mine(), store.state.noticesSeen[me]) : 0;
    },
    markSeen: async () => {
      const me = store.state.session?.userId;
      const last = Math.max(0, ...mine().map((n) => n.seq));
      if (!me || last === 0 || store.state.noticesSeen[me] === last) return;
      store.update((s) => ({ ...s, noticesSeen: { ...s.noticesSeen, [me]: last } }));
    },
  };
}
