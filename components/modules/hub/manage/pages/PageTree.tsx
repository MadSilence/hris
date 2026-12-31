"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  closestCenter,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  pointerWithin,
  useDroppable,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import {
  Copy01Icon,
  Archive02Icon,
  Delete02Icon,
  DragDropVerticalIcon,
  PencilEdit02Icon,
  UnavailableIcon,
  ArrowTurnBackwardIcon,
  CheckmarkCircle02Icon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { RowAction, RowActionDestructive, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import type { TreePage, TreeSection } from "@/models/hub";
import { MovingBlock } from "@/components/ui/ListMotion";
import { cn } from "@/lib/cn";
import {
  hubIcon,
  IconTile,
  NewPageRow,
  NewSectionTile,
  SECTION_CARD,
  SECTION_GRID,
  SectionHead,
  TruncatedTitle,
} from "../../shared";
import { SectionMenu, SectionName } from "./SectionMenu";
import {
  dropDragId,
  movePage,
  moveSection,
  pageDragId,
  parseDragId,
  sectionDragId,
  type PageMove,
  type SectionMove,
} from "./treeOps";

const ROW = "group relative flex h-8 items-center gap-2 rounded-control pr-0.5 pl-1.5 hover:bg-card";
/** Pages a card shows before "N more pages". */
const SHORT = 3;

export type PageTreeHandlers = {
  onSectionMove: (move: SectionMove) => void;
  onPageMove: (move: PageMove) => void;
  onAddPage: (sectionId: string) => void;
  onRenameSection: (section: TreeSection, name: string) => void;
  onSectionAppearance: (section: TreeSection) => void;
  onSectionAudience: (section: TreeSection) => void;
  onDeleteSection: (section: TreeSection) => void;
  /** Absent with a single section: there is nowhere to move a page, so "Move to…" is not offered. */
  onMovePageTo?: (page: TreePage) => void;
  onDuplicatePage: (page: TreePage) => void;
  onUnpublishPage: (page: TreePage) => void;
  onDeletePage: (page: TreePage) => void;
};

/** Where a dragged row will land right now: above or below this row. */
type Landing = "before" | "after" | null;

type SortableBits = Pick<
  ReturnType<typeof useSortable>,
  "setNodeRef" | "attributes" | "listeners" | "isDragging"
>;

/** The landing place: a line at the row's top or its bottom; for a card, at its side. */
const LandingLine: React.FC<{ at: Landing; side?: boolean }> = ({ at, side = false }) =>
  at ? (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none absolute z-10 rounded-pill bg-accent",
        side && "top-0 bottom-0 w-0.5",
        side && at === "before" && "-left-[9px]",
        side && at === "after" && "-right-[9px]",
        !side && "right-0 left-0 h-0.5",
        !side && at === "before" && "-top-[3px]",
        !side && at === "after" && "-bottom-[3px]",
      )}
    />
  ) : null;

/** The drag handle, on hover only. */
const DragHandle: React.FC<{ sortable?: SortableBits; label: string; className?: string }> = ({ sortable, label, className }) =>
  sortable ? (
    <button
      type="button"
      aria-label={label}
      className={cn(
        "absolute top-1/2 -left-2.5 flex h-4 w-3.5 -translate-y-1/2 cursor-grab items-center justify-center text-disabled opacity-0 group-hover:opacity-100 touch:opacity-100 focus-visible:opacity-100",
        className,
      )}
      {...sortable.attributes}
      {...sortable.listeners}
    >
      <Icon icon={DragDropVerticalIcon} size="sm" className="size-3.5" />
    </button>
  ) : null;

/** A page row that drags (`useSortable`); the overlay draws the same row without it. Rows never shift while dragging. */
const SortablePageRow: React.FC<{
  page: TreePage;
  handlers: PageTreeHandlers;
  landing: Landing;
  fixed: boolean;
}> = ({ page, handlers, landing, fixed }) => {
  const sortable = useSortable({ id: pageDragId(page.id), disabled: fixed });
  return <PageRow page={page} handlers={handlers} sortable={sortable} landing={landing} fixed={fixed} />;
};

/** What a page is besides its title: must read, a draft. */
const PageMark: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="shrink-0 rounded-pill border border-dashed border-strong px-2 text-home-micro leading-4 font-medium text-secondary tabular-nums">
    {children}
  </span>
);

const PageRow: React.FC<{
  page: TreePage;
  handlers: PageTreeHandlers;
  sortable?: SortableBits;
  landing?: Landing;
  fixed?: boolean;
}> = ({ page, handlers, sortable, landing = null, fixed = false }) => {
  const t = useTranslations("hub");
  const router = useRouter();
  const overlay = !sortable;
  return (
    <div
      ref={sortable?.setNodeRef}
      data-row={overlay ? undefined : page.id}
      className={cn(
        ROW,
        sortable?.isDragging && "opacity-40",
        overlay && "rotate-[-1.5deg] bg-card shadow-drag hover:bg-card",
      )}
    >
      <LandingLine at={landing} />
      {!fixed && <DragHandle sortable={sortable} label={t("manage.pages.dragToMove")} />}
      <Icon icon={hubIcon(page.icon)} size="sm" className="shrink-0 text-disabled" />
      <Link
        href={page.canChange ? `/hub/manage/pages/${page.id}/edit` : `/hub/handbook/${page.id}?preview=1`}
        className="flex min-w-0 flex-1 text-body text-primary no-underline hover:text-accent-text"
      >
        <TruncatedTitle title={page.title || t("manage.untitled")} />
      </Link>
      {page.mustRead && (
        <PageMark>{t("manage.pages.mustRead", { agreed: page.agreed, needed: page.needed })}</PageMark>
      )}
      {page.status !== "PUBLISHED" && <PageMark>{t(`manage.pageStatus.${page.status}`)}</PageMark>}
      <span className="flex shrink-0 items-center">
        {!overlay && (
          <RowActionsMenu label={t("manage.pageMenu", { title: page.title })}>
            {page.canChange && (
              <RowAction
                icon={<Icon icon={PencilEdit02Icon} size="sm" />}
                onClick={() => router.push(`/hub/manage/pages/${page.id}/edit`)}
              >
                {t("manage.menu.edit")}
              </RowAction>
            )}
            {page.mustRead && (
              <RowAction
                icon={<Icon icon={CheckmarkCircle02Icon} size="sm" />}
                onClick={() => router.push(`/hub/manage/pages/${page.id}/agreed`)}
              >
                {t("manage.menu.whoAgreed")}
              </RowAction>
            )}
            {handlers.onMovePageTo && (
              <RowAction
                icon={<Icon icon={ArrowTurnBackwardIcon} size="sm" />}
                onClick={() => handlers.onMovePageTo?.(page)}
              >
                {t("manage.menu.moveTo")}
              </RowAction>
            )}
            <RowAction
              icon={<Icon icon={Copy01Icon} size="sm" />}
              onClick={() => handlers.onDuplicatePage(page)}
            >
              {t("manage.menu.duplicate")}
            </RowAction>
            {page.canChange && page.status === "PUBLISHED" && (
              <RowAction
                icon={<Icon icon={UnavailableIcon} size="sm" />}
                onClick={() => handlers.onUnpublishPage(page)}
              >
                {t("manage.menu.unpublish")}
              </RowAction>
            )}
            {page.canChange && page.everAgreed && (
              <RowAction
                icon={<Icon icon={Archive02Icon} size="sm" />}
                onClick={() => handlers.onDeletePage(page)}
              >
                {t("manage.menu.archive")}
              </RowAction>
            )}
            {page.canChange && !page.everAgreed && (
              <RowActionDestructive
                icon={<Icon icon={Delete02Icon} size="sm" />}
                onClick={() => handlers.onDeletePage(page)}
              >
                {t("manage.menu.delete")}
              </RowActionDestructive>
            )}
          </RowActionsMenu>
        )}
      </span>
    </div>
  );
};

/** A section's head as it floats under the cursor while dragged. */
const SectionOverlayCard: React.FC<{ section: TreeSection }> = ({ section }) => {
  const t = useTranslations("hub");
  return (
    <div className="flex rotate-[-1.5deg] items-center gap-3 rounded-panel bg-card p-4 shadow-drag">
      <IconTile icon={hubIcon(section.icon)} color={section.color} size={36} />
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="truncate text-card-title text-primary">{section.name}</span>
        <span className="text-hint text-tertiary">{t("handbook.pages", { count: section.pages.length })}</span>
      </div>
    </div>
  );
};

const SectionCard: React.FC<{
  section: TreeSection;
  handlers: PageTreeHandlers;
  /** Every page of it, not the first three. */
  all: boolean;
  onAll: () => void;
  /** Only some of the pages are shown: nothing is dragged, and there is nothing to fold. */
  filtered: boolean;
  renaming: boolean;
  setRenaming: (id: string | null) => void;
  dragging: "page" | "section" | null;
  /** This section's landing line while a section is dragged; the page that a dragged page lands next to. */
  landing: Landing;
  pageLanding: { pageId: string; at: Landing } | null;
  joining: boolean;
}> = ({ section, handlers, all, onAll, filtered, renaming, setRenaming, dragging, landing, pageLanding, joining }) => {
  const t = useTranslations("hub");
  const sortable = useSortable({ id: sectionDragId(section.id), disabled: filtered });
  const drop = useDroppable({ id: dropDragId(section.id) });
  const pages = all || filtered ? section.pages : section.pages.slice(0, SHORT);

  return (
    <section
      ref={sortable.setNodeRef}
      data-row={section.id}
      aria-label={section.name}
      className={cn(SECTION_CARD, "relative", sortable.isDragging && "opacity-40", joining && dragging === "page" && "bg-accent-subtle")}
    >
      <LandingLine side at={dragging === "section" ? landing : null} />
      <div ref={drop.setNodeRef} className="group relative">
        {!filtered && <DragHandle sortable={sortable} label={t("manage.pages.dragToMove")} className="-left-3.5" />}
        <SectionHead
          icon={hubIcon(section.icon)}
          color={section.color}
          menu={
            section.canChange && (
              <SectionMenu
                label={t("manage.pages.sectionOptions")}
                icon={section.icon}
                onRename={() => setRenaming(section.id)}
                onAppearance={() => handlers.onSectionAppearance(section)}
                onAudience={() => handlers.onSectionAudience(section)}
                onDelete={() => handlers.onDeleteSection(section)}
              />
            )
          }
        >
          <SectionName
            name={section.name}
            renaming={renaming}
            className="w-full"
            onRename={(name) => {
              setRenaming(null);
              if (name && name !== section.name) handlers.onRenameSection(section, name);
            }}
          >
            <h2 className="line-clamp-2 text-card-title text-primary">{section.name}</h2>
          </SectionName>
          <span className="text-hint text-tertiary">{t("handbook.pages", { count: section.pages.length })}</span>
        </SectionHead>
      </div>
      <div className="mt-1.5 flex flex-col gap-1">
        <SortableContext items={pages.map((p) => pageDragId(p.id))} strategy={verticalListSortingStrategy}>
          {pages.map((page) => (
            <SortablePageRow
              key={page.id}
              page={page}
              handlers={handlers}
              fixed={filtered}
              landing={pageLanding && pageLanding.pageId === page.id ? pageLanding.at : null}
            />
          ))}
        </SortableContext>
        {!filtered && section.pages.length > SHORT && (
          <Button type="button" variant="link" className="w-fit px-1.5" onClick={onAll}>
            {all ? t("handbook.showLess") : t("manage.pages.morePages", { count: section.pages.length - SHORT })}
          </Button>
        )}
        <NewPageRow onClick={() => handlers.onAddPage(section.id)} />
      </div>
    </section>
  );
};

const toggled = (all: Set<string>, id: string) => {
  const next = new Set(all);
  if (!next.delete(id)) next.add(id);
  return next;
};

/**
 * The target is read from the pointer, never from the dragged row's rectangle: a dragged page lands next to the
 * page under the cursor, or at the end of the section whose head is under it; a dragged section takes the place of the
 * section under the cursor.
 */
export const treeCollision: CollisionDetection = (args) => {
  const kind = parseDragId(args.active.id)?.kind;
  const hits = pointerWithin(args);
  const of = (k: "page" | "drop" | "section") => hits.filter((h) => parseDragId(h.id)?.kind === k);
  if (kind === "section") {
    const sections = of("section").filter((h) => h.id !== args.active.id);
    if (sections.length) return sections;
    return closestCenter({
      ...args,
      droppableContainers: args.droppableContainers.filter(
        (c) => parseDragId(c.id)?.kind === "section",
      ),
    });
  }
  const pages = of("page").filter((h) => h.id !== args.active.id);
  if (pages.length) return pages;
  return of("drop");
};

/**
 * The handbook as its section cards: drag and drop within a section, into another (a drop on a section's head adds the
 * page at its end) and among sections. Moves save at once; the caller owns the requests and the Undo. The floating copy is
 * portalled to the body, so no scrolled or transformed parent moves it off the cursor.
 */
export const PageTree: React.FC<{
  sections: TreeSection[];
  handlers: PageTreeHandlers;
  renamingId: string | null;
  setRenamingId: (id: string | null) => void;
  /**
   * A search or a filter is on. Moves send a section's whole order, so nothing is dragged while a part of it is
   * hidden.
   */
  filtered?: boolean;
  onNewSection: () => void;
}> = ({ sections, handlers, renamingId, setRenamingId, filtered = false, onNewSection }) => {
  const t = useTranslations("hub");
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const [whole, setWhole] = React.useState<Set<string>>(new Set());
  const [active, setActive] = React.useState<{ kind: "page" | "section"; id: string } | null>(null);
  const [overId, setOverId] = React.useState<string | null>(null);
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const onDragStart = (event: DragStartEvent) => {
    const parsed = parseDragId(event.active.id);
    if (parsed && parsed.kind !== "drop") setActive({ kind: parsed.kind, id: parsed.id });
  };
  const onDragOver = (event: DragOverEvent) =>
    setOverId(typeof event.over?.id === "string" ? event.over.id : null);
  const reset = () => {
    setActive(null);
    setOverId(null);
  };

  const onDragEnd = (event: DragEndEvent) => {
    reset();
    const from = parseDragId(event.active.id);
    const to = parseDragId(event.over?.id);
    if (!from || !to) return;
    if (from.kind === "section") {
      const overSection =
        to.kind === "page" ? sections.find((s) => s.pages.some((p) => p.id === to.id))?.id : to.id;
      const move = overSection ? moveSection(sections, from.id, overSection) : null;
      if (move) handlers.onSectionMove(move);
      return;
    }
    if (from.kind === "page") {
      if (to.kind === "page") {
        const target = sections.find((s) => s.pages.some((p) => p.id === to.id));
        if (!target) return;
        const move = movePage(
          sections,
          from.id,
          target.id,
          target.pages.findIndex((p) => p.id === to.id),
        );
        if (move) handlers.onPageMove(move);
      } else {
        const move = movePage(sections, from.id, to.id, null);
        if (move) handlers.onPageMove(move);
      }
    }
  };

  // Where the line is drawn right now, from the same rule the drop applies: down the list it lands after the row
  // under the cursor, up the list — or into another section — before it.
  const over = parseDragId(overId);
  let sectionLanding: { id: string; at: Landing } | null = null;
  let pageLanding: { pageId: string; at: Landing } | null = null;
  let joiningId: string | null = null;
  if (active?.kind === "section" && over?.kind === "section" && over.id !== active.id) {
    const from = sections.findIndex((s) => s.id === active.id);
    const to = sections.findIndex((s) => s.id === over.id);
    if (from >= 0 && to >= 0) sectionLanding = { id: over.id, at: from < to ? "after" : "before" };
  }
  if (active?.kind === "page" && over?.kind === "page") {
    const source = sections.find((s) => s.pages.some((p) => p.id === active.id));
    const target = sections.find((s) => s.pages.some((p) => p.id === over.id));
    if (source && target) {
      const same = source.id === target.id;
      const fromIndex = source.pages.findIndex((p) => p.id === active.id);
      const toIndex = target.pages.findIndex((p) => p.id === over.id);
      pageLanding = { pageId: over.id, at: same && fromIndex < toIndex ? "after" : "before" };
      if (!same) joiningId = target.id;
    }
  }
  if (active?.kind === "page" && over?.kind === "drop") joiningId = over.id;

  const activePage =
    active?.kind === "page"
      ? sections.flatMap((s) => s.pages).find((p) => p.id === active.id)
      : null;
  const activeSection =
    active?.kind === "section" ? sections.find((s) => s.id === active.id) : null;

  const overlay = (
    <DragOverlay dropAnimation={null}>
      {activePage ? (
        <PageRow page={activePage} handlers={handlers} />
      ) : activeSection ? (
        <SectionOverlayCard section={activeSection} />
      ) : null}
    </DragOverlay>
  );

  return (
    <MovingBlock aria-label={t("manage.tabs.pages")} view={[filtered, ...whole].join()} className={SECTION_GRID}>
      <DndContext
        sensors={sensors}
        collisionDetection={treeCollision}
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDragEnd={onDragEnd}
        onDragCancel={reset}
      >
        <SortableContext
          items={sections.map((s) => sectionDragId(s.id))}
          strategy={rectSortingStrategy}
        >
          {sections.map((section) => (
            <SectionCard
              key={section.id}
              section={section}
              handlers={handlers}
              filtered={filtered}
              all={whole.has(section.id)}
              onAll={() => setWhole((prev) => toggled(prev, section.id))}
              renaming={renamingId === section.id}
              setRenaming={setRenamingId}
              dragging={active?.kind ?? null}
              landing={
                sectionLanding && sectionLanding.id === section.id ? sectionLanding.at : null
              }
              pageLanding={pageLanding}
              joining={joiningId === section.id}
            />
          ))}
        </SortableContext>
        {!filtered && <NewSectionTile onClick={onNewSection} />}
        {mounted ? createPortal(overlay, document.body) : overlay}
      </DndContext>
    </MovingBlock>
  );
};
