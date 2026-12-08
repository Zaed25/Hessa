import { Text } from "@hessa/ui";
import { ar } from "../../i18n/ar";
import { QueryGate } from "../shared/QueryGate";
import { Screen } from "../shared/Screen";
import { Holidays } from "./Holidays";
import { useHours } from "./useHours";
import { WeekEditor } from "./WeekEditor";

/** T4 "أوقاتي": weekly hours per day, breaks, daily cap, and days off with their effect shown first. */
export function HoursScreen() {
  const data = useHours();
  return (
    <Screen>
      <Text variant="title">{ar.hours.title}</Text>
      <QueryGate query={data}>
        {(d) => (d.schedule ? (
          <>
            <WeekEditor data={{ ...d, schedule: d.schedule }} />
            <Holidays data={{ ...d, schedule: d.schedule }} />
          </>
        ) : null)}
      </QueryGate>
    </Screen>
  );
}
