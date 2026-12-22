"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { FormError } from "@/components/feedback/FormError";
import {
  Dialog,
  DialogCancel,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/desact/dialog";
import { Button } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import { Label } from "@/components/desact/label";
import { RadioGroup, RadioGroupItem } from "@/components/desact/radio-group";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { PausedRulesNotice } from "@/components/modules/archive/PausedRulesNotice";
import { useDateFormatter } from "@/lib/date";
import type { ArchivedParent, PausedRule, UnitPlacement } from "@/models/archive";
import {
  initialSelection,
  toggleSelection,
  type RestoreChild,
} from "./restoreSelection";

type Props = {
  isOpen: boolean;
  /** "Unarchive department" — sentence case, like every label. */
  title: string;
  /** The name of the record being restored. */
  name: string;
  /** What comes back with it — each kind has its own sentence in the catalogue. */
  childKind: RestoreChildKind;
  items: RestoreChild[];
  /** Flows that stay paused after the restore. */
  pausedRules?: PausedRule[];
  /** The archived units above it, outermost first: it cannot come back until it has a place to go. */
  archivedParents?: ArchivedParent[];
  /** Active units it can move under instead. */
  parentOptions?: ArchivedParent[];
  isLoading?: boolean;
  errorMessage?: string | null;
  onConfirmAction: (restoreIds: string[], placement?: UnitPlacement) => void;
  onCancelAction: () => void;
};

export type RestoreChildKind = "positions" | "subDepartments" | "subTeams";

/** The picker's value for "no parent": a select cannot hold null. */
const TOP_LEVEL = "__top__";

/** Indentation per tree depth; past the last step everything sits at the deepest one. */
const INDENT = ["", "pl-6", "pl-12", "pl-[4.5rem]", "pl-24"];
const indentFor = (depth: number) => INDENT[Math.min(Math.max(depth - 1, 0), INDENT.length - 1)];

/**
 * Restoring a record whose archive took others along: the reader picks which come back. Cascade-archived
 * ones start ticked; separately archived ones start unticked and say when, since restoring them undoes a
 * separate decision. `toggleSelection` keeps a child from being chosen without its parent.
 * When everything above it is archived the reader also says where it goes. Mounted only while there is something to
 * choose or to say.
 */
export function RestoreWithChildrenModal({
  isOpen,
  title,
  name,
  childKind,
  items,
  pausedRules = [],
  archivedParents = [],
  parentOptions = [],
  isLoading = false,
  errorMessage,
  onConfirmAction,
  onCancelAction,
}: Props) {
  const t = useTranslations("settings");
  const formatDisplayDate = useDateFormatter();
  const tCommon = useTranslations("common");
  const confirmLabel = t("shared.restore.unarchive");
  const [selected, setSelected] = useState<Set<string>>(() => initialSelection(items));

  const [placement, setPlacement] = useState<UnitPlacement["placement"]>("RESTORE_PARENTS");
  const [parentId, setParentId] = useState(TOP_LEVEL);
  // Positions have no units above them, so only the unit kinds carry these words.
  const placementKind = childKind === "positions" || archivedParents.length === 0 ? null : childKind;

  const submit = () => {
    if (isLoading) return;
    const restoreIds = items.filter((item) => selected.has(item.id)).map((item) => item.id);
    if (!placementKind) {
      onConfirmAction(restoreIds);
      return;
    }
    onConfirmAction(
      restoreIds,
      placement === "MOVE"
        ? { placement, parentId: parentId === TOP_LEVEL ? null : parentId }
        : { placement },
    );
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== "Enter" || event.shiftKey) return;
    // Enter on Cancel still cancels; anywhere else in the dialog — a checkbox included — it submits.
    const target = event.target as HTMLElement;
    if (target.tagName === "BUTTON" && !["checkbox", "radio"].includes(target.getAttribute("role") ?? "")) return;
    // Enter in the open picker chooses an option.
    if (target.tagName === "INPUT" || target.getAttribute("role") === "option") return;
    event.preventDefault();
    submit();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open && !isLoading) onCancelAction(); }}>
      <DialogContent className="sm:max-w-md" onKeyDown={handleKeyDown}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {items.length > 0
              ? t(`shared.restore.description.${childKind}`, { name })
              : t("shared.restore.descriptionAlone", { name })}
          </DialogDescription>
        </DialogHeader>

        {placementKind && (
          <div className="space-y-2 text-body text-secondary">
            <Label id="restore-placement">{t(`shared.restore.placement.${placementKind}.legend`)}</Label>
            <RadioGroup
              aria-labelledby="restore-placement"
              value={placement}
              disabled={isLoading}
              onValueChange={(value) => setPlacement(value as UnitPlacement["placement"])}
            >
              <div className="flex items-start gap-2">
                <RadioGroupItem value="RESTORE_PARENTS" id="restore-parents" className="mt-0.5" />
                <Label htmlFor="restore-parents" className="mb-0 cursor-pointer font-normal">
                  {t(`shared.restore.placement.${placementKind}.restoreParents`, {
                    names: archivedParents.map((parent) => parent.name).join(" › "),
                  })}
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="MOVE" id="restore-move" />
                <Label htmlFor="restore-move" className="mb-0 cursor-pointer font-normal">
                  {t("shared.restore.placement.move")}
                </Label>
              </div>
            </RadioGroup>
            {placement === "MOVE" && (
              <SearchableSelect
                value={parentId}
                onChange={(value) => setParentId(value ?? TOP_LEVEL)}
                disabled={isLoading}
                clearable={false}
                aria-label={t(`shared.restore.placement.${placementKind}.parent`)}
                options={[
                  { value: TOP_LEVEL, label: t("shared.restore.placement.topLevel") },
                  ...parentOptions.map((option) => ({ value: option.id, label: option.name })),
                ]}
              />
            )}
          </div>
        )}

        {items.length > 0 && (
        <ul className="max-h-80 space-y-1 overflow-y-auto rounded-control border border-divider p-2">
          {items.map((item) => {
            const checkboxId = `restore-child-${item.id}`;
            return (
              <li key={item.id} className={indentFor(item.depth)}>
                <label
                  htmlFor={checkboxId}
                  className="flex cursor-pointer items-start gap-3 rounded-control px-2 py-1.5 text-body hover:bg-subtle"
                >
                  <Checkbox
                    id={checkboxId}
                    className="mt-0.5"
                    checked={selected.has(item.id)}
                    disabled={isLoading}
                    onCheckedChange={(checked) =>
                      setSelected((current) => toggleSelection(items, current, item.id, checked === true))
                    }
                  />
                  <span className="min-w-0">
                    <span className="font-medium text-primary">{item.name}</span>
                    {item.detail && <span className="ml-1.5 text-tertiary">{item.detail}</span>}
                    {!item.archivedWithParent && (
                      <span className="block text-hint text-tertiary">
                        {item.archivedAt
                          ? t("shared.restore.archivedOn", { date: formatDisplayDate(item.archivedAt, { style: "medium" }) })
                          : t("shared.restore.archived")}
                      </span>
                    )}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
        )}

        {(items.length > 0 || childKind !== "positions") && (
        <p className="m-0 text-body text-tertiary">
          {/* Archiving a job family leaves its people their positions; a department or a team lets its people go. */}
          {t(childKind === "positions" ? "shared.restore.peopleKept" : "shared.restore.peopleNote")}
        </p>
        )}

        <PausedRulesNotice rules={pausedRules} />

        <FormError message={errorMessage} />

        <DialogFooter>
          <DialogCancel onClick={onCancelAction} disabled={isLoading}>
            {tCommon("actions.cancel")}
          </DialogCancel>
          <Button type="button" onClick={submit} disabled={isLoading}>
            {isLoading ? t("shared.restore.busy", { label: confirmLabel }) : confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
