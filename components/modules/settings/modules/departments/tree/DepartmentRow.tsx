"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useDraggable, useDroppable } from "@dnd-kit/core";
import {
  Add01Icon,
  ArrowDown01Icon,
  ArrowRight01Icon,
  Building03Icon,
  DragDropVerticalIcon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { PersonLine } from "@/components/modules/settings/shared/PersonLine";
import { SettingsCell, useSettingsCellRole, useSettingsTracks } from "@/components/modules/settings/shared/SettingsSheet";
import { HighlightedLabel } from "@/components/ui/Combobox";
import { cn } from "@/lib/cn";
import type { TreeRow } from "./departmentTree";

/** One level in. */
const STEP = 24;
export const DEPARTMENTS_HREF = "/settings/general/departments";

type Props = {
  row: TreeRow;
  /** Absent while a search decides what is open. */
  onToggle?: (id: string) => void;
  /** What is being searched for, marked in the name. */
  query?: string;
  /** In a table of what is inside one department: its first level is not the company's top. */
  nested?: boolean;
  editing?: {
    onAddInside: (id: string) => void;
    /** Whether the department being dragged may land here; null while nothing is dragged. */
    allowed: boolean | null;
  };
};

/** One department of the nested table. */
export const DepartmentRow: React.FC<Props> = ({ row: { node, depth, inside, open }, onToggle, query = "", nested, editing }) => {
  const t = useTranslations("structure.departments");
  const tracks = useSettingsTracks();
  const cell = useSettingsCellRole();
  const drag = useDraggable({ id: node.id, disabled: !editing });
  const drop = useDroppable({ id: node.id, disabled: !editing?.allowed });
  const { setNodeRef: setDragRef } = drag;
  const { setNodeRef: setDropRef } = drop;
  // Without the dragged row's own box nothing is measured, and no row ever takes the drop.
  const setRowRef = React.useCallback(
    (element: HTMLElement | null) => {
      setDragRef(element);
      setDropRef(element);
    },
    [setDragRef, setDropRef],
  );
  const top = depth === 0 && !nested;
  const name = <HighlightedLabel text={node.name} query={query} />;
  const nameClass = cn("truncate", inside > 0 ? "text-record font-medium text-primary" : top ? "font-medium text-primary" : "text-secondary");

  return (
    <div
      ref={setRowRef}
      role="row"
      aria-level={depth + 1}
      aria-expanded={inside > 0 ? open : undefined}
      style={{ gridTemplateColumns: tracks }}
      className={cn(
        "group relative grid min-h-[52px] min-w-[640px] items-center gap-x-4 border-t border-divider px-[34px] text-body text-primary hover:bg-accent-subtle",
        drop.isOver && "bg-accent-subtle ring-2 ring-accent-ring ring-inset",
        editing?.allowed === false && "opacity-50",
        drag.isDragging && "opacity-40",
      )}
    >
      <span role={cell} className="flex min-w-0 items-center self-stretch">
        {editing && (
          <button
            type="button"
            ref={drag.setActivatorNodeRef}
            aria-label={t("list.drag", { name: node.name })}
            className="mr-8 flex size-4 shrink-0 cursor-grab items-center justify-center rounded-glyph text-secondary outline-none focus-visible:shadow-focus"
            {...drag.attributes}
            {...drag.listeners}
          >
            <Icon icon={DragDropVerticalIcon} size="sm" />
          </button>
        )}
        {Array.from({ length: depth }, (_, level) => (
          <span key={level} aria-hidden style={{ width: STEP }} className="flex shrink-0 justify-center self-stretch pr-2">
            <span className="w-px bg-divider" />
          </span>
        ))}
        {inside > 0 ? (
          <button
            type="button"
            aria-label={open ? t("list.fold", { name: node.name }) : t("list.unfold", { name: node.name })}
            aria-expanded={open}
            disabled={!onToggle}
            onClick={() => onToggle?.(node.id)}
            className="relative z-1 mr-2 flex size-4 shrink-0 items-center justify-center rounded-glyph text-secondary outline-none before:absolute before:-inset-2 focus-visible:shadow-focus"
          >
            <Icon icon={open ? ArrowDown01Icon : ArrowRight01Icon} size="sm" />
          </button>
        ) : (
          <span aria-hidden className="mr-2 w-4 shrink-0" />
        )}
        {top && <Icon icon={Building03Icon} size="sm" className="mr-2 size-[18px] shrink-0 text-accent-text" />}
        {editing ? (
          <span className={nameClass}>{name}</span>
        ) : (
          <Link
            href={`${DEPARTMENTS_HREF}/${node.id}`}
            className={cn(nameClass, "no-underline outline-none after:absolute after:inset-0 focus-visible:after:shadow-focus")}
          >
            {name}
          </Link>
        )}
        {inside > 0 && (
          <span className="ml-2 shrink-0 rounded-pill bg-mist px-2 text-hint font-medium text-secondary">
            {t("list.inside", { count: inside })}
          </span>
        )}
      </span>
      <SettingsCell>{node.lead ? <PersonLine person={node.lead} /> : <span className="text-tertiary">{t("noLead")}</span>}</SettingsCell>
      <SettingsCell><span className="tabular-nums">{node.totalPeople}</span></SettingsCell>
      <span role={cell} className="relative flex justify-end">
        {editing ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="secondary"
                size="icon-sm"
                aria-label={t("list.addInsideNamed", { name: node.name })}
                onClick={() => editing.onAddInside(node.id)}
                className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 touch:opacity-100"
              >
                <Icon icon={Add01Icon} size="sm" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{t("list.addInside")}</TooltipContent>
          </Tooltip>
        ) : (
          <Icon icon={ArrowRight01Icon} size="sm" className="text-tertiary" />
        )}
      </span>
    </div>
  );
};

/** The columns of a table of departments, for its header. */
export const useDepartmentColumns = () => {
  const t = useTranslations("structure.departments");
  return [
    { label: t("list.department"), width: "minmax(0,1.9fr)" },
    { label: t("lead"), width: "minmax(0,1fr)" },
    { label: t("list.people"), width: "96px" },
  ];
};
