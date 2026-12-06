import type { Named } from "../../data/types";

/** Looks up a catalogue name by id; falls back to the id so a missing seed is visible, not blank. */
export const nameOf = (items: Named[] | undefined, id: string): string => items?.find((i) => i.id === id)?.name ?? id;
