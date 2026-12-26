"use client";

import { useRef, useState, type CSSProperties, type FC, type ReactNode } from "react";
import { closestCenter, DndContext } from "@dnd-kit/core";
import { SortableContext, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useTranslations } from "next-intl";
import { Briefcase01Icon, Building03Icon, Cancel01Icon, Location01Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/desact/dropdown-menu";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { DragHandle, useDragSensors, useDragWords } from "@/components/modules/settings/modules/profileFields/SortableList";
import { cn } from "@/lib/cn";
import type { HolidayLineKind, HolidayWayRow } from "@/models/publicHolidays/holidayCalendars";
import { PlacePicker } from "./PlacePicker";
import { moveRow, newLine, rowId, type DraftRow } from "./wayDraft";

const KINDS: { kind: HolidayLineKind; icon: IconSvgElement }[] = [
  { kind: "OFFICE", icon: Building03Icon },
  { kind: "TEAM", icon: UserGroupIcon },
  { kind: "COUNTRY", icon: Location01Icon },
  { kind: "EMPLOYMENT_TYPE", icon: Briefcase01Icon },
];

// The other lines stay where they are while one is dragged; an accent line shows where it lands.
const STAY = () => null;

const OffButton: FC<{ label: string; onClick: () => void; disabled?: boolean }> = ({ label, onClick, disabled }) => (
  <Button
    type="button"
    variant="ghost"
    size="icon-sm"
    aria-label={label}
    title={label}
    disabled={disabled}
    onClick={onClick}
    className="absolute top-3.5 -right-8 text-tertiary"
  >
    <Icon icon={Cancel01Icon} size="sm" />
  </Button>
);

const Line: FC<{
  id: string;
  name: string;
  landing: "above" | "below" | null;
  disabled: boolean;
  onRemove: () => void;
  children: ReactNode;
}> = ({ id, name, landing, disabled, onRemove, children }) => {
  const t = useTranslations("holidays.way.mix");
  const { setNodeRef, attributes, listeners, transform, isDragging } = useSortable({ id, disabled });
  const style: CSSProperties = { transform: CSS.Translate.toString(transform) };
  return (
    <li
      ref={setNodeRef}
      style={style}
      className={cn("group/line relative", isDragging && "z-10 rounded-popover bg-card shadow-drag")}
    >
      {landing && (
        <span
          aria-hidden
          className={cn("absolute inset-x-0 z-10 h-0.5 rounded-pill bg-accent", landing === "above" ? "-top-px" : "-bottom-px")}
        />
      )}
      {!disabled && (
        <DragHandle
          sortable={{ setNodeRef, attributes, listeners, style, isDragging }}
          name={name}
          className={cn(
            "absolute top-[22px] -left-7 size-[18px] opacity-0 group-focus-within/line:opacity-100 group-hover/line:opacity-100 pointer-coarse:opacity-100",
            isDragging && "cursor-grabbing text-accent-text opacity-100",
          )}
        />
      )}
      {children}
      <OffButton label={t("remove", { name })} onClick={onRemove} disabled={disabled} />
    </li>
  );
};

/** The lines of the mix, top first: dragged by their handles, taken off, added. */
export const MixLines: FC<{
  rows: DraftRow[];
  offices: HolidayWayRow[];
  disabled: boolean;
  onChange: (rows: DraftRow[]) => void;
  renderRow: (row: DraftRow) => ReactNode;
}> = ({ rows, offices, disabled, onChange, renderRow }) => {
  const t = useTranslations("holidays.way.mix");
  const tCommon = useTranslations("common");
  const sensors = useDragSensors();
  const dragWords = useDragWords((id) => rows.find((row) => rowId(row) === id)?.name);
  const [active, setActive] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const [adding, setAdding] = useState<HolidayLineKind | null>(null);
  const chosen = useRef<HolidayLineKind | null>(null);
  const ids = rows.map(rowId);
  const from = active ? ids.indexOf(active) : -1;
  const to = over ? ids.indexOf(over) : -1;
  const stop = () => {
    setActive(null);
    setOver(null);
  };

  return (
    <>
      <DndContext
        accessibility={dragWords}
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={(event) => setActive(String(event.active.id))}
        onDragOver={(event) => setOver(event.over ? String(event.over.id) : null)}
        onDragCancel={stop}
        onDragEnd={(event) => {
          stop();
          if (event.over && event.over.id !== event.active.id) {
            onChange(moveRow(rows, String(event.active.id), String(event.over.id)));
          }
        }}
      >
        <SortableContext items={ids} strategy={STAY}>
          <ul className="-my-3 divide-y divide-divider">
            {rows.map((row, index) => (
              <Line
                key={ids[index]}
                id={ids[index]}
                name={row.name}
                disabled={disabled}
                landing={from < 0 || to !== index || from === to ? null : to < from ? "above" : "below"}
                onRemove={() => onChange(rows.filter((one) => one !== row))}
              >
                {renderRow(row)}
              </Line>
            ))}
            {adding && (
              <li className="relative py-3">
                <PlacePicker
                  kind={adding}
                  offices={offices}
                  label={t(`kinds.${adding}`)}
                  taken={new Set(rows.filter((row) => row.kind === adding).map((row) => row.ref))}
                  onPick={({ ref, name, choice }) => {
                    setAdding(null);
                    onChange([...rows, newLine(adding, ref, name, choice)]);
                  }}
                />
                <OffButton label={tCommon("actions.cancel")} onClick={() => setAdding(null)} />
              </li>
            )}
          </ul>
        </SortableContext>
      </DndContext>
      <div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="secondary" size="sm" glyph="add" disabled={disabled || adding !== null}>
              {t("add")}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="w-[220px]"
            onCloseAutoFocus={(event) => {
              // The picker takes the focus, and it can only once the menu has let go of it.
              if (!chosen.current) return;
              event.preventDefault();
              setAdding(chosen.current);
              chosen.current = null;
            }}
          >
            {KINDS.map(({ kind, icon }) => (
              <DropdownMenuItem key={kind} onSelect={() => { chosen.current = kind; }}>
                <Icon icon={icon} className="size-[18px]" />
                {t(`kinds.${kind}`)}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </>
  );
};
