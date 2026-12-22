"use client";

import * as React from "react";
import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { DragDropVerticalIcon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";
import { Icon } from "@/components/desact/icon";
import { SortableRow, type SortableApi } from "@/components/utils/SortableRow";
import { cn } from "@/lib/cn";

export const useDragSensors = () =>
  useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

export const DragHandle: React.FC<{ sortable: SortableApi; name: string; className?: string }> = ({ sortable, name, className }) => {
  const t = useTranslations("settings.profileFields");
  return (
    <button
      type="button"
      {...sortable.attributes}
      {...sortable.listeners}
      aria-label={t("drag", { name })}
      className={cn(
        "flex size-4 shrink-0 cursor-grab touch-none items-center justify-center rounded-glyph text-tertiary outline-none focus-visible:shadow-focus",
        className,
      )}
    >
      <Icon icon={DragDropVerticalIcon} size="sm" />
    </button>
  );
};

/** A list put in order by its handles. */
export const SortableList = <T extends { key: string }>({
  items,
  onChange,
  children,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  children: (item: T, sortable: SortableApi, index: number) => React.ReactNode;
}) => {
  const sensors = useDragSensors();
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={({ active, over }) => {
        if (!over || active.id === over.id) return;
        const at = (key: unknown) => items.findIndex((item) => item.key === key);
        onChange(arrayMove(items, at(active.id), at(over.id)));
      }}
    >
      <SortableContext items={items.map((item) => item.key)} strategy={verticalListSortingStrategy}>
        {items.map((item, index) => (
          <SortableRow key={item.key} id={item.key}>{(sortable) => children(item, sortable, index)}</SortableRow>
        ))}
      </SortableContext>
    </DndContext>
  );
};
