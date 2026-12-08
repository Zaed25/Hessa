import type { TeacherSchedule, Weekday } from "@hessa/domain";
import type { Offering, Teacher } from "../../types";

const evenings = (days: Weekday[], from = 16, to = 21): TeacherSchedule => ({
  windows: days.map((weekday) => ({ weekday, startMin: from * 60, endMin: to * 60 })),
  exceptions: [],
  gapMin: 15,
});

const SAT_TO_THU: Weekday[] = [6, 0, 1, 2, 3, 4];

export const teachers: Teacher[] = [
  {
    id: "t-samer", name: "سامر الحلبي", phone: "0944 111 001", gender: "male", yearsExp: 12,
    bio: "مدرّس رياضيات للبكالوريا من ١٢ سنة. بركّز على حل نماذج الوزارة وتنظيم وقت الامتحان.",
    verifiedIdentity: true, verifiedDegree: true, homeAreaId: "mezzeh", serviceAreaIds: ["mezzeh", "malki"],
    schedule: evenings(SAT_TO_THU), policy: "half", tier: "pro", ratingSum: 86, ratingCount: 18,
  },
  {
    id: "t-reem", name: "ريم الخطيب", phone: "0944 111 002", gender: "female", yearsExp: 3,
    bio: "خريجة فيزيا من جامعة دمشق. بدرّس عندي بالبيت، ومجموعات صغيرة لاحقاً.",
    verifiedIdentity: true, verifiedDegree: false, homeAreaId: "rukn", serviceAreaIds: [],
    schedule: evenings([6, 1, 3], 15, 20), policy: "full", tier: "free", ratingSum: 0, ratingCount: 0,
  },
  {
    id: "t-basel", name: "باسل عيسى", phone: "0944 111 003", gender: "male", yearsExp: 6,
    bio: "إنكليزي للتاسع أونلاين: قواعد ومحادثة وتحضير للامتحان.",
    verifiedIdentity: false, verifiedDegree: true, homeAreaId: "malki", serviceAreaIds: [],
    schedule: evenings([6, 0, 1, 2, 3, 4, 5], 17, 22), policy: "none", tier: "pro", ratingSum: 32, ratingCount: 7,
  },
  {
    id: "t-lama", name: "لمى الصباغ", phone: "0944 111 004", gender: "female", yearsExp: 8,
    bio: "رياضيات للتاسع. صبورة مع الطلاب اللي عندهن ضعف بالأساسيات.",
    verifiedIdentity: true, verifiedDegree: true, homeAreaId: "mezzeh", serviceAreaIds: ["mezzeh"],
    schedule: evenings(SAT_TO_THU, 15, 20), policy: "half", tier: "free", ratingSum: 52, ratingCount: 11,
  },
  {
    id: "t-wassim", name: "وسيم درويش", phone: "0944 111 005", gender: "male", yearsExp: 9,
    bio: "فيزيا بكالوريا علمي، مع ملخصات لكل وحدة.",
    verifiedIdentity: true, verifiedDegree: false, homeAreaId: "mezzeh", serviceAreaIds: ["mezzeh", "malki"],
    schedule: evenings([0, 2, 4]), policy: "half", tier: "pro", ratingSum: 16, ratingCount: 4,
  },
];

export const offerings: Offering[] = [
  { id: "o-samer-math", teacherId: "t-samer", subjectId: "math", gradeIds: ["bac-sci"], modes: ["student_home", "online"], price: 600, durationMin: 90, trialPrice: 300, trialDurationMin: 60 },
  { id: "o-reem-physics", teacherId: "t-reem", subjectId: "physics", gradeIds: ["g9", "bac-sci"], modes: ["teacher_home"], price: 450, durationMin: 60, trialPrice: 200, trialDurationMin: 60 },
  { id: "o-basel-english", teacherId: "t-basel", subjectId: "english", gradeIds: ["g9"], modes: ["online"], price: 350, durationMin: 60, trialPrice: 0, trialDurationMin: 45 },
  { id: "o-lama-math", teacherId: "t-lama", subjectId: "math", gradeIds: ["g9"], modes: ["student_home"], price: 400, durationMin: 60, trialPrice: 200, trialDurationMin: 60 },
  { id: "o-wassim-physics", teacherId: "t-wassim", subjectId: "physics", gradeIds: ["bac-sci"], modes: ["student_home"], price: 550, durationMin: 90, trialPrice: 250, trialDurationMin: 60 },
];
