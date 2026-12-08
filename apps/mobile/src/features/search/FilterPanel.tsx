import { activeFilterCount, type SearchFilters } from "@hessa/domain";
import { Chip, Row, Text } from "@hessa/ui";
import type { Mode } from "../../data/types";
import { ar } from "../../i18n/ar";
import { fill, formatMoney, formatNumber } from "../../lib/format";
import { MoreToggle } from "../shared/MoreToggle";
import { toggle } from "../shared/toggle";

const MODES: Mode[] = ["student_home", "teacher_home", "online"];
/** Price caps a family can pick; the mockup's prices run 300–600. */
const PRICE_CAPS = [350, 450, 550];
const GENDERS = [undefined, "female", "male"] as const;

interface Props {
  filters: SearchFilters;
  onChange: (filters: SearchFilters) => void;
}

/** PRD 16.9 hard filters, one tap away so the first search stays two choices. */
export function FilterPanel({ filters, onChange }: Props) {
  const set = (patch: Partial<SearchFilters>) => onChange({ ...filters, ...patch });
  const on = activeFilterCount(filters);
  return (
    <MoreToggle label={on > 0 ? fill(ar.search.filters.openCount, { count: formatNumber(on) }) : ar.search.filters.open}>
      <Text variant="label">{ar.search.filters.place}</Text>
      <Row wrap>
        {MODES.map((m) => <Chip key={m} label={ar.modes[m]} selected={filters.modes?.includes(m) ?? false} onPress={() => set({ modes: toggle(filters.modes ?? [], m) })} />)}
      </Row>
      <Text variant="label">{ar.search.filters.price}</Text>
      <Row wrap>
        <Chip label={ar.search.filters.any} selected={filters.maxPrice === undefined} onPress={() => set({ maxPrice: undefined })} />
        {PRICE_CAPS.map((p) => <Chip key={p} label={fill(ar.search.filters.upTo, { price: formatMoney(p) })} selected={filters.maxPrice === p} onPress={() => set({ maxPrice: p })} />)}
      </Row>
      <Text variant="label">{ar.search.filters.teacher}</Text>
      <Row wrap>
        {GENDERS.map((g) => <Chip key={g ?? "any"} label={ar.search.filters.gender[g ?? "any"]} selected={filters.gender === g} onPress={() => set({ gender: g })} />)}
        <Chip label={ar.search.filters.verifiedOnly} selected={filters.verifiedOnly === true} onPress={() => set({ verifiedOnly: !filters.verifiedOnly })} />
      </Row>
    </MoreToggle>
  );
}
