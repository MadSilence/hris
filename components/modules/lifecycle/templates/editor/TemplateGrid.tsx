"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { PlusSignIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/desact/popover";
import { cn } from "@/lib/cn";
import { PersonAvatar } from "@/components/ui/PersonAvatar";
import { UserPickerField, type PickedUser } from "@/components/ui/UserPickerField/UserPickerField";
import { PhaseGrid, phasesOf, type Phase, type PhaseGridColumn } from "@/components/modules/lifecycle/shared/phaseGrid";
import type { ProcessType } from "@/models/lifecycle";
import type { DraftItem, Lane } from "./draft";
import {
  cellItems,
  draftReasonOf,
  dueText,
  laterPredecessor,
  onLinkPage,
  type DropTarget,
} from "./editorModel";
import { TemplateTaskCard } from "./TemplateTaskCard";

/** A crowded cell shows this many cards, then "{n} more on Day 1". */
export const CELL_LIMIT = 4;

/** The second header line under a phase: "1–6 days after". */
const RANGE: Partial<Record<Phase, "WEEK_1" | "MONTH_1" | "LATER" | "AFTER_LAST_DAY">> = {
  WEEK_1: "WEEK_1",
  MONTH_1: "MONTH_1",
  LATER: "LATER",
  AFTER_LAST_DAY: "AFTER_LAST_DAY",
};

const DRAG_TYPE = "application/x-noddo-template-task";

type Props = {
  type: ProcessType;
  items: DraftItem[];
  signable: ReadonlySet<string> | null;
  unreadyForms: ReadonlySet<string> | null;
  lanes: Lane[];
  readOnly: boolean;
  onOpenAction: (key: string) => void;
  onAddAction: (laneId: string, phase: Phase) => void;
  onMoveAction: (key: string, target: DropTarget) => void;
  onAddPersonAction: (user: PickedUser) => void;
};

/**
 * The template as rows of people by phases. Keyboard: Tab walks the cards, Enter opens one; a cell's Add task is
 * reached by Tab as well. Moving by drag is a shortcut — the task window's When and Who does it do the same.
 */
export function TemplateGrid({ type, items, signable, unreadyForms, lanes, readOnly, onOpenAction, onAddAction, onMoveAction, onAddPersonAction }: Props) {
  const t = useTranslations("lifecycle");
  const [dragKey, setDragKey] = React.useState<string | null>(null);
  const [overCell, setOverCell] = React.useState<string | null>(null);
  const [expanded, setExpanded] = React.useState<Set<string>>(new Set());
  const [picking, setPicking] = React.useState(false);
  const phases = phasesOf(type);

  const columns: PhaseGridColumn[] = phases.map((phase) => {
    const range = RANGE[phase];
    return {
      key: phase,
      anchor: phase === "DAY_1" || phase === "LAST_DAY",
      label: (
        <span className="flex flex-col">
          <span>{t(`phases.${phase}`)}</span>
          {range && <span className="text-hint font-normal text-tertiary">{t(`templateEditor.phaseRange.${range}`)}</span>}
        </span>
      ),
    };
  });

  const byKey = new Map(items.map((i) => [i.key, i]));
  const laneById = new Map(lanes.map((l) => [l.id, l]));
  const draggedKey = (e: React.DragEvent) => dragKey ?? (e.dataTransfer.getData(DRAG_TYPE) || null);

  const drop = (e: React.DragEvent, lane: Lane, phase: Phase, beforeKey: string | null) => {
    e.preventDefault();
    e.stopPropagation();
    const key = draggedKey(e);
    setDragKey(null);
    setOverCell(null);
    if (key) onMoveAction(key, { lane, phase, beforeKey });
  };

  const rowSub = (lane: Lane): string | null => {
    if (lane.assigneeKind === "ONBOARDING_MANAGER" || lane.assigneeKind === "MENTOR") {
      return t(`templateEditor.rowSub.${lane.assigneeKind}`);
    }
    if (lane.assigneeKind === "SPECIFIC_USER" && lane.problem) {
      if (lane.problem === "BLOCKED") return t("canvas.laneBlocked");
      return lane.problem === "LEFT" ? t("canvas.laneLeft") : lane.problem === "NOT_STARTED_DRAFT" ? t("canvas.laneNotStarted") : null;
    }
    return null;
  };

  const card = (item: DraftItem, lane: Lane, phase: Phase) => {
    const title = item.title.trim() || t("templateEditor.untitled");
    const due = dueText(t, type, item);
    const reason = draftReasonOf(item, signable, unreadyForms);
    const waitsOn = item.waitsFor.map((k) => byKey.get(k)).filter((x): x is DraftItem => Boolean(x));
    const late = laterPredecessor(items, item);
    const waitsTitle = (late ?? waitsOn[0])?.title.trim() || t("templateEditor.untitled");
    const waits = waitsOn.length === 0
      ? null
      : late
        ? t("templateEditor.waitsConflict", { title: waitsTitle, day: dueText(t, type, late) })
        : t("templateEditor.waitsFor", { title: waitsOn.map((w) => w.title.trim() || t("templateEditor.untitled")).join(", ") });
    return (
      <TemplateTaskCard
        key={item.key}
        kind={item.kind}
        title={title}
        due={due}
        label={t("templateEditor.cardLabel", { title, day: due, person: lane.label })}
        linkPage={onLinkPage(type, item) ? t("templateEditor.onLinkPage") : null}
        waits={waits}
        waitsLate={Boolean(late)}
        draft={reason ? { pill: t("templateEditor.draft"), missing: t(`templateEditor.finishIt.${reason}`) } : null}
        readOnly={readOnly}
        dragging={dragKey === item.key}
        onOpen={() => onOpenAction(item.key)}
        onDragStart={(e) => {
          e.dataTransfer.setData(DRAG_TYPE, item.key);
          e.dataTransfer.effectAllowed = "move";
          setDragKey(item.key);
        }}
        onDragEnd={() => { setDragKey(null); setOverCell(null); }}
        onDragOver={readOnly ? undefined : (e) => { e.preventDefault(); e.dataTransfer.dropEffect = "move"; }}
        onDrop={readOnly ? undefined : (e) => drop(e, lane, phase, item.key)}
      />
    );
  };

  return (
    <div className="flex flex-col">
      <PhaseGrid
        tone="ACCENT"
        ariaLabel={t("templateEditor.gridLabel")}
        columns={columns}
        cellProps={(rowKey, columnKey) => {
          const lane = laneById.get(rowKey);
          const cellKey = `${rowKey}|${columnKey}`;
          if (!lane || readOnly) return { className: "group/cell" };
          return {
            className: cn("group/cell", overCell === cellKey && "bg-accent-muted"),
            onDragOver: (e) => {
              e.preventDefault();
              e.dataTransfer.dropEffect = "move";
              if (overCell !== cellKey) setOverCell(cellKey);
            },
            onDragLeave: (e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOverCell(null);
            },
            onDrop: (e) => drop(e, lane, columnKey as Phase, null),
          };
        }}
        rows={lanes.map((lane) => ({
          key: lane.id,
          head: (
            <>
              <PersonAvatar name={lane.label} size={28} />
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-body font-semibold text-primary">{lane.label}</span>
                {rowSub(lane) && <span className="text-hint break-words text-secondary">{rowSub(lane)}</span>}
              </span>
            </>
          ),
          cells: Object.fromEntries(phases.map((phase) => {
            const cellKey = `${lane.id}|${phase}`;
            const all = cellItems(items, type, lane.id, phase);
            const open = expanded.has(cellKey);
            const shown = open ? all : all.slice(0, CELL_LIMIT);
            const hidden = all.length - shown.length;
            const toggle = () => setExpanded((s) => {
              const next = new Set(s);
              if (next.has(cellKey)) next.delete(cellKey); else next.add(cellKey);
              return next;
            });
            return [phase, (
              <>
                {shown.map((item) => card(item, lane, phase))}
                {hidden > 0 && (
                  <button type="button" onClick={toggle}
                    className="self-start rounded-control px-1.5 py-1 text-label font-medium text-accent-text hover:bg-subtle">
                    {t("templateEditor.moreInCell", { count: hidden, phase: t(`phases.${phase}`) })}
                  </button>
                )}
                {open && all.length > CELL_LIMIT && (
                  <button type="button" onClick={toggle}
                    className="self-start rounded-control px-1.5 py-1 text-label font-medium text-secondary hover:bg-subtle">
                    {t("templateEditor.showFewer")}
                  </button>
                )}
                {!readOnly && (
                  <button
                    type="button"
                    aria-label={t("templateEditor.addTaskIn", { person: lane.label, phase: t(`phases.${phase}`) })}
                    onClick={() => onAddAction(lane.id, phase)}
                    className={cn(
                      "flex h-9 w-full items-center justify-center gap-1.5 rounded-tint border border-dashed border-accent-ring bg-card",
                      "text-label font-medium text-accent-text outline-none opacity-0 transition-opacity",
                      "focus-visible:opacity-100 focus-visible:shadow-focus group-hover/cell:opacity-100",
                    )}
                  >
                    <Icon icon={PlusSignIcon} size="sm" />
                    {t("shared.addTask")}
                  </button>
                )}
              </>
            )];
          })),
        }))}
      />
      {!readOnly && (
        <div className="border-t border-divider pt-3">
          <Popover open={picking} onOpenChange={setPicking}>
            <PopoverTrigger asChild>
              <Button glyph="add" type="button" variant="ghost" size="sm" className="text-secondary">
                {t("canvas.addPerson")}
              </Button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-80 space-y-2">
              <p className="text-body font-medium">{t("canvas.addPersonTitle")}</p>
              <p className="text-hint text-tertiary">{t("canvas.addPersonHint")}</p>
              <UserPickerField
                value={null}
                placeholder={t("templateEditor.addPersonPicked")}
                onChange={(u) => {
                  if (!u) return;
                  onAddPersonAction(u);
                  setPicking(false);
                }}
              />
            </PopoverContent>
          </Popover>
        </div>
      )}
    </div>
  );
}
