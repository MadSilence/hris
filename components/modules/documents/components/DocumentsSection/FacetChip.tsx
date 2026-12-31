"use client";

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/desact/dropdown-menu";
import { FilterChip } from "@/components/ui/FilterChip";
import { useDisplayLocale } from "@/lib/date";

/**
 * A filter chip with its menu: ticks and counts, only what has documents, no search row of its own.
 * Picked, the chip reads "Person: Meryem Alaoui", or "Category: Identity +3" on one line.
 */
export function FacetChip({
  label,
  selected,
  nameOf,
  options,
  onChange,
}: {
  label: string;
  selected: string[];
  nameOf: (id: string) => string;
  options: { id: string; name: string; count: number }[];
  onChange: (ids: string[]) => void;
}) {
  const locale = useDisplayLocale();
  const text = selected.length === 0
    ? label
    : `${label}: ${nameOf(selected[0])}${selected.length > 1 ? ` +${selected.length - 1}` : ""}`;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <FilterChip withArrow selected={selected.length > 0} className="max-w-[280px]">
          <span className="truncate">{text}</span>
        </FilterChip>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="max-h-80 min-w-[240px] overflow-y-auto">
        {options.map((o) => (
          <DropdownMenuCheckboxItem
            key={o.id}
            checked={selected.includes(o.id)}
            onSelect={(e) => e.preventDefault()}
            onCheckedChange={(on) => onChange(on ? [...selected, o.id] : selected.filter((id) => id !== o.id))}
          >
            <span className="min-w-0 flex-1 truncate">{o.name}</span>
            <span className="ml-3 text-hint tabular-nums text-tertiary">{o.count.toLocaleString(locale)}</span>
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
