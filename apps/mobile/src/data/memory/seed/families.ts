import type { Student } from "../../types";

export const guardians = [
  { id: "g-rana", name: "رنا العلي", areaId: "mezzeh" },
  { id: "g-omar", name: "أبو عمر", areaId: "rukn" },
  { id: "g-other", name: "عيلة تانية", areaId: "mezzeh" },
];

export const students: Student[] = [
  { id: "s-karim", guardianId: "g-rana", name: "كريم", gradeId: "g9", areaId: "mezzeh", notes: "ضعيف شوي بالجبر" },
  { id: "s-salma", guardianId: "g-rana", name: "سلمى", gradeId: "bac-sci", areaId: "mezzeh" },
  { id: "s-omar", guardianId: "g-omar", name: "عمر", gradeId: "g9", areaId: "rukn" },
  // Other families' children, so teachers have a realistic week.
  { id: "s-lian", guardianId: "g-other", name: "ليان", gradeId: "bac-sci", areaId: "malki", notes: "بدها تركيز عالتكامل" },
  { id: "s-majd", guardianId: "g-other", name: "مجد", gradeId: "bac-sci", areaId: "mezzeh" },
  { id: "s-hala", guardianId: "g-other", name: "هلا", gradeId: "g9", areaId: "mezzeh" },
  { id: "s-tim", guardianId: "g-other", name: "تيم", gradeId: "g9", areaId: "mezzeh" },
  { id: "s-rami", guardianId: "g-other", name: "رامي", gradeId: "bac-sci", areaId: "mezzeh", notes: "عندو امتحان تجريبي بعد أسبوعين" },
  { id: "s-yara", guardianId: "g-other", name: "يارا", gradeId: "bac-sci", areaId: "malki" },
  { id: "s-dana", guardianId: "g-other", name: "دانة", gradeId: "bac-sci", areaId: "malki" },
];
