"use client";

import { useState, type ReactNode } from "react";
import {
  closestCenter,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import type { FormQuestion } from "@/models/forms";
import { useDragWords } from "@/components/modules/settings/modules/profileFields/SortableList";
import { FoldedQuestionCard, type DragHandle } from "./QuestionCard";

// The cards stay where they are while one is dragged; a line shows where it lands instead.
const STAY = () => null;

function Sortable({ id, children }: { id: string; children: (handle: DragHandle, dragging: boolean) => ReactNode }) {
  const { setNodeRef, setActivatorNodeRef, attributes, listeners, isDragging } = useSortable({ id });
  return (
    <div ref={setNodeRef}>
      {children({ ref: setActivatorNodeRef, props: { ...attributes, ...listeners } }, isDragging)}
    </div>
  );
}

const DropLine = () => <div aria-hidden className="-my-2 h-1 rounded-pill bg-accent" />;

/** The questions in order, each draggable by its handle. */
export function QuestionList({
  questions,
  onMove,
  renderCard,
}: {
  questions: FormQuestion[];
  onMove: (fromId: string, toId: string) => void;
  renderCard: (question: FormQuestion, handle: DragHandle, dragging: boolean) => ReactNode;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const dragWords = useDragWords((id) => questions.find((one) => one.id === id)?.label);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const ids = questions.map((q) => q.id);
  const from = activeId ? ids.indexOf(activeId) : -1;
  const to = overId ? ids.indexOf(overId) : -1;
  const active = questions[from];

  const end = (e: DragEndEvent) => {
    setActiveId(null);
    setOverId(null);
    if (e.over && e.active.id !== e.over.id) onMove(String(e.active.id), String(e.over.id));
  };

  return (
    <DndContext
      accessibility={dragWords}
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={(e) => setActiveId(String(e.active.id))}
      onDragOver={(e) => setOverId(e.over ? String(e.over.id) : null)}
      onDragCancel={() => {
        setActiveId(null);
        setOverId(null);
      }}
      onDragEnd={end}
    >
      <SortableContext items={ids} strategy={STAY}>
        <div className="flex flex-col gap-3">
          {questions.map((q, i) => (
            <div key={q.id} className="flex flex-col gap-3">
              {from >= 0 && to === i && to < from && <DropLine />}
              <Sortable id={q.id}>{(handle, dragging) => renderCard(q, handle, dragging)}</Sortable>
              {from >= 0 && to === i && to > from && <DropLine />}
            </div>
          ))}
        </div>
      </SortableContext>
      <DragOverlay dropAnimation={null}>
        {active ? <FoldedQuestionCard question={active} questions={questions} className="shadow-drag" /> : null}
      </DragOverlay>
    </DndContext>
  );
}
