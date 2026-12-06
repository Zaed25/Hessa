import type { Named } from "../../types";

// Launch scope (PRD 14): grade 9 and baccalaureate, three subjects, a few Damascus areas.
export const subjects: Named[] = [
  { id: "math", name: "رياضيات" },
  { id: "physics", name: "فيزيا" },
  { id: "english", name: "إنكليزي" },
];

export const grades: Named[] = [
  { id: "g9", name: "التاسع" },
  { id: "bac-sci", name: "بكالوريا علمي" },
  { id: "bac-lit", name: "بكالوريا أدبي" },
];

export const areas: Named[] = [
  { id: "mezzeh", name: "المزة" },
  { id: "rukn", name: "ركن الدين" },
  { id: "malki", name: "المالكي" },
];
