/** Adds the item if missing, removes it if there: for multi-pick chips. */
export const toggle = <T,>(items: T[], item: T): T[] => (items.includes(item) ? items.filter((i) => i !== item) : [...items, item]);
