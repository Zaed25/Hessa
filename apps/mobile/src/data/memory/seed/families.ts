import type { Guardian, Student } from "../../types";

export const guardians: Guardian[] = [
  { id: "g-rana", name: "رنا العلي", areaId: "mezzeh", phone: "0933222001" },
  { id: "g-omar", name: "أبو عمر", areaId: "rukn", phone: "0933222002" },
  { id: "g-other", name: "عيلة تانية", areaId: "mezzeh", phone: "0933222003" },
];

export const students: Student[] = [
  { id: "s-karim", guardianId: "g-rana", guardianPhone: "0933 222 001", name: "كريم", gradeId: "g9", areaId: "mezzeh", notes: "ضعيف شوي بالجبر" },
  { id: "s-salma", guardianId: "g-rana", guardianPhone: "0933 222 001", name: "سلمى", gradeId: "bac-sci", areaId: "mezzeh" },
  { id: "s-omar", guardianId: "g-omar", guardianPhone: "0933 222 002", name: "عمر", gradeId: "g9", areaId: "rukn" },
  // Other families' children, so teachers have a realistic week.
  { id: "s-lian", guardianId: "g-other", guardianPhone: "0933 222 003", name: "ليان", gradeId: "bac-sci", areaId: "malki", notes: "بدها تركيز عالتكامل" },
  { id: "s-majd", guardianId: "g-other", guardianPhone: "0933 222 003", name: "مجد", gradeId: "bac-sci", areaId: "mezzeh" },
  { id: "s-hala", guardianId: "g-other", guardianPhone: "0933 222 003", name: "هلا", gradeId: "g9", areaId: "mezzeh" },
  { id: "s-tim", guardianId: "g-other", guardianPhone: "0933 222 003", name: "تيم", gradeId: "g9", areaId: "mezzeh" },
  { id: "s-rami", guardianId: "g-other", guardianPhone: "0933 222 003", name: "رامي", gradeId: "bac-sci", areaId: "mezzeh", notes: "عندو امتحان تجريبي بعد أسبوعين" },
  { id: "s-yara", guardianId: "g-other", guardianPhone: "0933 222 003", name: "يارا", gradeId: "bac-sci", areaId: "malki" },
  { id: "s-dana", guardianId: "g-other", guardianPhone: "0933 222 003", name: "دانة", gradeId: "bac-sci", areaId: "malki" },
];
