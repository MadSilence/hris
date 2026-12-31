"use client";

import { useMemo, useState, type FC } from "react";
import { useTranslations } from "next-intl";
import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Archive02Icon, ArrowLeft01Icon, Delete02Icon, DragDropVerticalIcon, PlusSignIcon } from "@hugeicons/core-free-icons";
import type { LeaveType, TimeOffPolicy } from "@/models/timeOff";
import { LeaveTypeCategory, LeaveTypeIcon, LeaveTypeStatus } from "@/api/modules/timeOff/leaveTypes/dto";
import { TimeOffPolicyStatus } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { Button } from "@/components/desact/button";
import { Dialog, DialogClose, DialogContent, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { useDragWords } from "@/components/modules/settings/modules/profileFields/SortableList";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { isEditingInline } from "@/components/ui/InlineRename";
import { showError } from "@/lib/errors/errorToast";
import { showUndoToast } from "@/lib/feedback/undoToast";
import { useArchiveLeaveType } from "../../hooks/useArchiveLeaveType";
import { messageForError } from "@/lib/errors/errorMessages";
import { cn } from "@/lib/cn";
import { useCreateLeaveType } from "../../hooks/useCreateLeaveType";
import { useDeleteLeaveType, useReorderLeaveTypes } from "../../hooks/useLeaveTypeListChanges";
import { useRestoreLeaveType } from "../../hooks/useRestoreLeaveType";
import { useUpdateLeaveType } from "../../hooks/useUpdateLeaveType";
import { LEAVE_TYPE_ICONS } from "../../lib/leaveTypeIcons";
import { ArchiveCategoryDialog } from "./ArchiveCategoryDialog";
import { CategoryIconPicker } from "./CategoryIconPicker";
import { CategoryNameField } from "./CategoryNameField";

const ROW = "flex min-h-14 items-center gap-3 border-b border-divider bg-card px-1";

/** Time off categories: their order, names and icons, each saved as it is changed, and the archived ones behind it. */
export const CategoriesDialog: FC<{ types: LeaveType[]; policies: TimeOffPolicy[]; onClose: () => void }> = ({
  types,
  policies,
  onClose,
}) => {
  const t = useTranslations("timeOff.categories");
  const tCommon = useTranslations("common");
  const [archivedView, setArchivedView] = useState(false);
  const [adding, setAdding] = useState<LeaveTypeIcon | null>(null);
  const [archiving, setArchiving] = useState<LeaveType | null>(null);
  const [deleting, setDeleting] = useState<LeaveType | null>(null);
  const create = useCreateLeaveType();
  const update = useUpdateLeaveType();
  const restore = useRestoreLeaveType();
  const archiveAgain = useArchiveLeaveType();
  const reorder = useReorderLeaveTypes();
  const remove = useDeleteLeaveType();
  const { active, archived } = useMemo(() => {
    const sorted = [...types].sort((a, b) => a.position - b.position);
    return {
      active: sorted.filter((one) => one.status !== LeaveTypeStatus.Archived),
      archived: sorted.filter((one) => one.status === LeaveTypeStatus.Archived),
    };
  }, [types]);
  const dragWords = useDragWords((id) => active.find((one) => one.id === id)?.name);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const policiesIn = (type: LeaveType, inArchive: boolean) =>
    policies.filter((one) => one.leaveTypeId === type.id && (one.status === TimeOffPolicyStatus.Archived) === inArchive).length;

  const save = (type: LeaveType, change: { name?: string; icon?: LeaveTypeIcon }) =>
    update.mutateAsync({
      id: type.id,
      name: type.name,
      description: type.description,
      // Null leaves what it means as it is.
      category: null,
      version: type.version,
      ...change,
    });

  const drop = ({ active: moved, over }: DragEndEvent) => {
    if (!over || moved.id === over.id) return;
    const ids = active.map((one) => one.id);
    reorder.mutate(arrayMove(ids, ids.indexOf(String(moved.id)), ids.indexOf(String(over.id))), { onError: showError });
  };

  const unarchive = async (type: LeaveType) => {
    try {
      await restore.mutateAsync({ id: type.id });
    } catch (error) {
      showError(error);
      return;
    }
    showUndoToast({
      message: tCommon("unarchivedToast", { name: type.name, parents: "none", flows: 0 }),
      name: type.name,
      onUndo: () => archiveAgain.mutateAsync({ id: type.id }),
    });
  };

  const back = archivedView && archived.length > 0;
  return (
    <>
      <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
        <DialogContent
          aria-describedby={undefined}
          frame="simple"
          className="sm:max-w-[640px]"
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            (event.currentTarget as HTMLElement | null)?.focus();
          }}
          onEscapeKeyDown={(event) => { if (isEditingInline()) event.preventDefault(); }}
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {back ? (
                <Button type="button" variant="ghost" size="icon-sm" aria-label={tCommon("actions.back")} onClick={() => setArchivedView(false)}>
                  <Icon icon={ArrowLeft01Icon} size="sm" />
                </Button>
              ) : null}
              {t(back ? "archivedTitle" : "title")}
            </DialogTitle>
          </DialogHeader>
          <div className="mt-1 flex min-h-7 items-center gap-3">
            <p className="flex-1 text-hint text-tertiary">{t(back ? "archivedHint" : "hint")}</p>
            {!back && archived.length > 0 ? (
              <button
                type="button"
                onClick={() => setArchivedView(true)}
                className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-pill border border-divider px-2.5 text-label text-secondary outline-none hover:bg-subtle focus-visible:shadow-focus"
              >
                <Icon icon={Archive02Icon} size="sm" />
                {t("archived")}
                <span className="font-normal text-tertiary tabular-nums">{archived.length}</span>
              </button>
            ) : null}
          </div>

          {back ? (
            <ul className="mt-5 max-h-[52vh] overflow-y-auto border-t border-divider">
              {archived.map((type) => (
                <li key={type.id} className={cn(ROW, "last:border-b-0")}>
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-pill bg-accent-subtle text-accent-text">
                    <Icon icon={LEAVE_TYPE_ICONS[type.icon]} size="sm" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-body font-medium text-primary">{type.name}</span>
                    <span className="block text-hint text-tertiary">{t("archivedPolicies", { count: policiesIn(type, true) })}</span>
                  </span>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    loading={restore.isPending && restore.variables?.id === type.id}
                    onClick={() => void unarchive(type)}
                  >
                    {t("unarchive")}
                  </Button>
                  {type.deletable ? (
                    <Button type="button" variant="ghost" size="icon-sm" aria-label={t("deleteOf", { name: type.name })} onClick={() => setDeleting(type)}>
                      <Icon icon={Delete02Icon} size="sm" className="text-tertiary" />
                    </Button>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <>
              <DndContext accessibility={dragWords} sensors={sensors} collisionDetection={closestCenter} onDragEnd={drop}>
                <SortableContext items={active.map((one) => one.id)} strategy={verticalListSortingStrategy}>
                  <ul className="mt-5 max-h-[52vh] overflow-y-auto border-t border-divider">
                    {active.map((type) => (
                      <CategoryRow
                        key={type.id}
                        type={type}
                        count={policiesIn(type, false)}
                        // Something has to be left to hold the policies.
                        onArchive={active.length > 1 ? () => setArchiving(type) : undefined}
                        onIcon={(icon) => void save(type, { icon }).catch(showError)}
                        onName={(name) => save(type, { name }).then(() => null, messageForError)}
                      />
                    ))}
                    {adding ? (
                      <li className={cn(ROW, "items-start py-2.5 pl-[42px]")}>
                        <span className="flex h-9 items-center">
                          <CategoryIconPicker icon={adding} name={t("newName")} onPick={setAdding} />
                        </span>
                        <CategoryNameField
                          name=""
                          isNew
                          onDrop={() => setAdding(null)}
                          onSave={(name) =>
                            create.mutateAsync({ name, description: null, category: LeaveTypeCategory.Other, icon: adding })
                              .then(() => { setAdding(null); return null; }, messageForError)}
                        />
                      </li>
                    ) : null}
                  </ul>
                </SortableContext>
              </DndContext>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="mt-2 gap-2 self-start text-accent-text"
                disabled={adding !== null}
                onClick={() => setAdding(LeaveTypeIcon.Calendar)}
              >
                <Icon icon={PlusSignIcon} size="sm" />
                {t("add")}
              </Button>
            </>
          )}

          <div className="mt-6 flex justify-end">
            <DialogClose asChild>
              <Button type="button">{tCommon("actions.done")}</Button>
            </DialogClose>
          </div>
        </DialogContent>
      </Dialog>

      {archiving ? (
        <ArchiveCategoryDialog
          category={archiving}
          others={active.filter((one) => one.id !== archiving.id)}
          policies={policies}
          onClose={() => setArchiving(null)}
        />
      ) : null}
      <ConfirmActionModal
        isOpen={deleting !== null}
        title={t("deleteTitle", { name: deleting?.name ?? "" })}
        description={t("deleteText")}
        confirmLabel={tCommon("actions.delete")}
        destructive
        onRunAction={async () => {
          try {
            await remove.mutateAsync({ id: deleting?.id ?? "" });
            setDeleting(null);
            return null;
          } catch (error) {
            return messageForError(error);
          }
        }}
        onCancelAction={() => setDeleting(null)}
      />
    </>
  );
};

const CategoryRow: FC<{
  type: LeaveType;
  count: number;
  onArchive?: () => void;
  onIcon: (icon: LeaveTypeIcon) => void;
  onName: (name: string) => Promise<string | null>;
}> = ({ type, count, onArchive, onIcon, onName }) => {
  const t = useTranslations("timeOff.categories");
  const tCommon = useTranslations("common");
  const { setNodeRef, setActivatorNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({ id: type.id });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(ROW, "relative", isDragging && "z-10 rounded-control shadow-drag")}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={t("move", { name: type.name })}
        className="flex h-8 w-[18px] shrink-0 cursor-grab touch-none items-center justify-center rounded-control text-tertiary outline-none hover:text-primary focus-visible:shadow-focus"
      >
        <Icon icon={DragDropVerticalIcon} size="sm" />
      </button>
      <CategoryIconPicker icon={type.icon} name={type.name} onPick={onIcon} />
      <CategoryNameField name={type.name} onSave={onName} />
      <span className="shrink-0 text-label font-normal text-tertiary">{t("policies", { count })}</span>
      {onArchive ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button type="button" variant="ghost" size="icon-sm" aria-label={t("archiveOf", { name: type.name })} onClick={onArchive}>
              <Icon icon={Archive02Icon} size="sm" className="text-tertiary" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>{tCommon("actions.archive")}</TooltipContent>
        </Tooltip>
      ) : null}
    </li>
  );
};
