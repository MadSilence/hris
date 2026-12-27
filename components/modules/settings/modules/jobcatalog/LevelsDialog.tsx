"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { closestCenter, DndContext } from "@dnd-kit/core";
import { arrayMove, SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Add01Icon, Delete02Icon, DragDropVerticalIcon } from "@hugeicons/core-free-icons";
import { useAccess } from "@/components/auth/useAccess";
import { Button } from "@/components/desact/button";
import {
  Dialog,
  DialogCancel,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { FormError } from "@/components/feedback/FormError";
import { ConfirmCancelModal, submitFormIn } from "@/components/ui/ConfirmCancelModal";
import { useDragSensors, useDragWords } from "@/components/modules/settings/modules/profileFields/SortableList";
import { SortableRow } from "@/components/utils/SortableRow";
import { messageForError } from "@/lib/errors/errorMessages";
import { showSuccess } from "@/lib/errors/errorToast";
import { canAccess } from "@/models/access";
import type { JobLevel } from "@/models/job";
import { useSaveJobLevels } from "./hooks/useJobCatalog";
import { RemoveLevelDialog } from "./RemoveLevelDialog";

type Row = { key: string; id?: string; name: string; people: number };

const rowsOf = (levels: JobLevel[]): Row[] =>
  levels.map((level) => ({ key: level.id, id: level.id, name: level.name, people: level.assignedUsersCount ?? 0 }));
const written = (rows: Row[]) => JSON.stringify(rows.map((row) => [row.id, row.name.trim()]));

/** The company's one ladder: names, order, additions and removals, saved together. Mounted while open. */
export const LevelsDialog: React.FC<{ levels: JobLevel[]; version?: string; onClose: () => void }> = ({ levels, version, onClose }) => {
  const t = useTranslations("structure.jobCatalog.levels");
  const tList = useTranslations("structure.jobCatalog.list");
  const tCommon = useTranslations("common");
  const { access } = useAccess();
  const mayRemove = canAccess({ access, resource: "JOBS.LEVEL", action: "MANAGE" });
  const save = useSaveJobLevels();
  const form = React.useRef<HTMLDivElement>(null);
  const added = React.useRef(0);
  const blank = (): Row => ({ key: `new-${added.current++}`, name: "", people: 0 });
  // As they were when the window opened: a refetch must not move the rows being edited.
  const [opened] = React.useState(() => rowsOf(levels));
  const [openedVersion] = React.useState(version);
  const [rows, setRows] = React.useState<Row[]>(() => (opened.length > 0 ? opened : [{ key: "first", name: "", people: 0 }]));
  const [removing, setRemoving] = React.useState<Row | null>(null);
  const [leaving, setLeaving] = React.useState(false);
  const [mistake, setMistake] = React.useState<string | null>(null);
  const sensors = useDragSensors();
  const dragWords = useDragWords((key) => rows.find((row) => row.key === key)?.name);

  const change = (next: Row[]) => {
    setMistake(null);
    save.reset();
    setRows(next);
  };
  const remove = (row: Row) => {
    change(rows.filter((one) => one.key !== row.key));
    setRemoving(null);
  };
  const dirty = written(rows.filter((row) => row.id || row.name.trim())) !== written(opened);
  const close = () => {
    if (save.isPending) return;
    if (dirty) setLeaving(true);
    else onClose();
  };
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (save.isPending) return;
    // A row added and left empty is not a level; a stored one emptied is a mistake.
    const kept = rows.filter((row) => row.id || row.name.trim());
    const names = kept.map((row) => row.name.trim().toLowerCase());
    if (names.includes("")) return setMistake(t("nameRequired"));
    if (new Set(names).size !== names.length) return setMistake(t("nameTaken"));
    if (!dirty) return onClose();
    save.mutate(
      {
        levels: kept.map(({ id, name }) => ({ id, name: name.trim() })),
        removed: opened.flatMap((row) => (row.id && !kept.some((one) => one.id === row.id) ? [row.id] : [])),
        version: openedVersion,
      },
      { onSuccess: () => { showSuccess(t("saved")); onClose(); } },
    );
  };

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && close()}>
        <DialogContent ref={form} size="lg">
          <form onSubmit={submit} noValidate className="flex min-h-0 flex-col gap-4">
            <DialogHeader>
              <DialogTitle>{t("title")}</DialogTitle>
              <DialogDescription>{t("description")}</DialogDescription>
            </DialogHeader>
            <DndContext
              accessibility={dragWords}
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={({ active, over }) => {
                if (!over || active.id === over.id) return;
                const at = (key: unknown) => rows.findIndex((row) => row.key === key);
                change(arrayMove(rows, at(active.id), at(over.id)));
              }}
            >
              <SortableContext items={rows.map((row) => row.key)} strategy={verticalListSortingStrategy}>
                <ul className="flex flex-col gap-3">
                  {rows.map((row) => (
                    <SortableRow key={row.key} id={row.key}>
                      {(sortable) => (
                        <li ref={sortable.setNodeRef} style={sortable.style} className="flex items-center gap-2.5">
                          <button
                            type="button"
                            aria-label={t("drag", { name: row.name })}
                            className="flex size-4 shrink-0 cursor-grab touch-none items-center justify-center rounded-glyph text-secondary outline-none focus-visible:shadow-focus"
                            {...sortable.attributes}
                            {...sortable.listeners}
                          >
                            <Icon icon={DragDropVerticalIcon} size="sm" />
                          </button>
                          <Input
                            value={row.name}
                            maxLength={255}
                            aria-label={t("name")}
                            autoFocus={!row.id}
                            disabled={save.isPending}
                            onChange={(event) =>
                              change(rows.map((one) => (one.key === row.key ? { ...one, name: event.target.value } : one)))}
                            className="flex-1"
                          />
                          <span className="w-20 shrink-0 text-right text-label font-normal text-secondary">
                            {row.id && tList("peopleCount", { count: row.people })}
                          </span>
                          {!row.id || mayRemove ? (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              aria-label={t("remove", { name: row.name })}
                              disabled={save.isPending}
                              onClick={() => (row.people > 0 ? setRemoving(row) : remove(row))}
                            >
                              <Icon icon={Delete02Icon} size="sm" />
                            </Button>
                          ) : null}
                        </li>
                      )}
                    </SortableRow>
                  ))}
                </ul>
              </SortableContext>
            </DndContext>
            <div>
              <Button type="button" variant="link" disabled={save.isPending} onClick={() => change([...rows, blank()])}>
                <Icon icon={Add01Icon} size="sm" />
                {t("add")}
              </Button>
            </div>
            <FormError message={mistake ?? (save.error ? messageForError(save.error) : null)} />
            <DialogFooter>
              <DialogCancel type="button" variant="secondary" disabled={save.isPending} onClick={close}>
                {tCommon("actions.cancel")}
              </DialogCancel>
              <Button type="submit" loading={save.isPending}>{tCommon("actions.save")}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      {removing && <RemoveLevelDialog level={removing} onRemove={() => remove(removing)} onClose={() => setRemoving(null)} />}
      <ConfirmCancelModal
        isOpen={leaving}
        onSaveAction={() => submitFormIn(form)}
        onCancelAction={() => setLeaving(false)}
        changes={rows.filter((row) => JSON.stringify(row) !== JSON.stringify(opened.find((one) => one.key === row.key)) && (row.id || row.name.trim())).length
          + opened.filter((one) => !rows.some((row) => row.key === one.key)).length || 1}
        onConfirmAction={onClose}
      />
    </>
  );
};
