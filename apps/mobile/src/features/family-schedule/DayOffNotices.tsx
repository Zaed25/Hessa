import { Banner } from "@hessa/ui";
import type { Lesson, Named } from "../../data/types";
import { ar } from "../../i18n/ar";
import { fill, formatDateTime } from "../../lib/format";

/** The family is told, not asked: lessons called off for the teacher's day off, no fee (T4). */
export function DayOffNotices({ lessons, names }: { lessons: Lesson[]; names: { children: Named[]; teachers: Named[] } }) {
  return lessons.map((l) => (
    <Banner
      key={`off-${l.id}`}
      tone="warning"
      text={fill(ar.hours.familyNotice, {
        child: names.children.find((c) => c.id === l.studentId)?.name ?? "",
        teacher: names.teachers.find((t) => t.id === l.teacherId)?.name ?? "",
        time: formatDateTime(l.start),
      })}
    />
  ));
}
