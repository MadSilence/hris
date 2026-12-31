"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import {
  Dialog,
  DialogCancel,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/desact/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/desact/select";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { SearchBox } from "@/components/ui/SearchBox";
import { EmptyState } from "@/components/feedback/EmptyState";
import { showUndoToast } from "@/lib/feedback/undoToast";
import { showError } from "@/lib/errors/errorToast";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import type { ActionResult } from "@/lib/errors/withActionError";
import type { TreePage, TreeSection } from "@/models/hub";
import {
  createHubSectionAction,
  deleteHubPageAction,
  duplicateHubPageAction,
  moveHubPageAction,
  reorderHubPagesAction,
  reorderHubSectionsAction,
  updateHubSectionAction,
} from "../../actions";
import { useInvalidateHub, usePageTree } from "../../hooks";
import { HUB_COLORS, HubLoadError, HubState, LoadingBlock, SkeletonRows } from "../../shared";
import { useNewPage } from "../../reader/useNewPage";
import { AudienceDialog } from "../audience";
import { ManageFrame } from "../ManageFrame";
import { DeleteSectionDialog } from "./DeleteSectionDialog";
import { PageTree, type PageTreeHandlers } from "./PageTree";
import { SectionAppearanceDialog } from "./SectionMenu";
import { filterTree, nextFreeColor, onlyMustRead, type PageMove } from "./treeOps";
import { unwrapAction } from "@/lib/errors/unwrapAction";

type Pending =
  | { kind: "appearance"; section: TreeSection }
  | { kind: "audience"; section: TreeSection }
  | { kind: "deleteSection"; section: TreeSection }
  | { kind: "moveTo"; page: TreePage }
  | { kind: "duplicate"; page: TreePage }
  | { kind: "deletePage"; page: TreePage };

/** "Move to…": the page into another section, at its end. */
const MoveToDialog: React.FC<{
  page: TreePage;
  sections: TreeSection[];
  onClose: () => void;
  onMove: (sectionId: string) => void;
}> = ({ page, sections, onClose, onMove }) => {
  const t = useTranslations("hub");
  const current = sections.find((s) => s.pages.some((p) => p.id === page.id))?.id ?? "";
  // The page's own section is not offered: nothing is shown disabled.
  const others = sections.filter((s) => s.id !== current);
  const [target, setTarget] = React.useState(others[0]?.id ?? "");
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent size="sm">
        <DialogHeader>
          <DialogTitle>{t("manage.moveToTitle", { title: page.title })}</DialogTitle>
          <DialogDescription className="sr-only">{t("manage.menu.moveTo")}</DialogDescription>
        </DialogHeader>
        <Select value={target} onValueChange={setTarget}>
          <SelectTrigger aria-label={t("manage.pages.section")}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {others.map((s) => (
              <SelectItem key={s.id} value={s.id}>
                {s.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <DialogFooter>
          <DialogCancel onClick={onClose}>{t("actions.cancel")}</DialogCancel>
          <Button type="button" onClick={() => target && onMove(target)}>
            {t("manage.move")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

/** Pages: the handbook as a tree, searchable, with drag and drop, section menus and New section. */
export const PagesContainer: React.FC = () => {
  const t = useTranslations("hub");
  const router = useRouter();
  const tree = usePageTree();
  const invalidate = useInvalidateHub();
  // A hub with no section asks for one first, as the tree's own new section row.
  const newPage = useNewPage(() => void newSection());
  const [sections, setSections] = React.useState<TreeSection[]>([]);
  const [query, setQuery] = React.useState("");
  const pathname = usePathname();
  const mustRead = useSearchParams().get("mustRead") === "1";
  const [renamingId, setRenamingId] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState<Pending | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [confirmError, setConfirmError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (tree.data) setSections(tree.data.sections);
  }, [tree.data]);

  const act = async <T,>(run: () => Promise<ActionResult<T>>): Promise<boolean> => {
    try {
      unwrapAction(await run());
      void invalidate();
      return true;
    } catch (error) {
      showError(error);
      void invalidate();
      return false;
    }
  };

  const applyPageMove = async (move: PageMove, undoable = true) => {
    const before = sections;
    setSections(move.sections);
    const ok =
      move.kind === "reorder"
        ? await act(() => reorderHubPagesAction(move.request))
        : await act(() => moveHubPageAction({ id: move.pageId, request: move.request }));
    if (!ok) {
      setSections(before);
      return;
    }
    if (!undoable) return;
    // Every drop of a page: saved at once, "Moved to {section}" with Undo.
    const name = before.find((s) => s.id === move.request.sectionId)?.name ?? "";
    if (move.kind === "move") {
      showUndoToast({
        message: t("manage.toasts.movedTo", { section: name }),
        onUndo: async () => {
          setSections(before);
          await act(() =>
            moveHubPageAction({
              id: move.pageId,
              request: { sectionId: move.from.sectionId, position: move.from.position },
            }),
          );
        },
      });
    } else {
      const previous = before.find((s) => s.id === move.request.sectionId);
      showUndoToast({
        message: t("manage.toasts.movedTo", { section: name }),
        onUndo: async () => {
          setSections(before);
          if (previous)
            await act(() =>
              reorderHubPagesAction({
                sectionId: previous.id,
                ids: previous.pages.map((p) => p.id),
              }),
            );
        },
      });
    }
  };

  const handlers: PageTreeHandlers = {
    onSectionMove: (move) => {
      const before = sections;
      setSections(move.sections);
      void act(() => reorderHubSectionsAction(move.request)).then(
        (ok) => !ok && setSections(before),
      );
    },
    onPageMove: (move) => void applyPageMove(move),
    onAddPage: (sectionId) => void newPage.create(sectionId),
    onRenameSection: (section, name) =>
      void act(() => updateHubSectionAction({ id: section.id, write: { name, version: section.version } })),
    onSectionAppearance: (section) => setPending({ kind: "appearance", section }),
    onSectionAudience: (section) => setPending({ kind: "audience", section }),
    onDeleteSection: (section) => setPending({ kind: "deleteSection", section }),
    onMovePageTo: sections.length > 1 ? (page) => setPending({ kind: "moveTo", page }) : undefined,
    onDuplicatePage: (page) => setPending({ kind: "duplicate", page }),
    onUnpublishPage: (page) =>
      // Held on the server, not taken back: there is no "publish again" that would not also publish the draft. The tree
      // reads it as published until the server applies it, and is read again then.
      void holdWithUndo({
        kind: "HUB_PAGE_UNPUBLISH",
        targetId: page.id,
        message: t("manage.toasts.unpublished"),
        invalidate,
      }),
    onDeletePage: (page) => setPending({ kind: "deletePage", page }),
  };

  const newSection = async () => {
    try {
      const created = unwrapAction(
        await createHubSectionAction({
          name: t("manage.pages.newSection"),
          icon: "book",
          // The next free tag colour — never gray, which disappears on the Mist cards.
          color: nextFreeColor(
            sections.map((s) => s.color),
            HUB_COLORS.filter((c) => c !== "gray"),
          ),
          audience: null,
        }),
      );
      await tree.refetch();
      setRenamingId(created.id);
    } catch (error) {
      showError(error);
    }
  };

  const confirmPage = async () => {
    if (!pending || (pending.kind !== "duplicate" && pending.kind !== "deletePage")) return;
    setBusy(true);
    setConfirmError(null);
    try {
      if (pending.kind === "duplicate") {
        const created = unwrapAction(await duplicateHubPageAction(pending.page.id));
        router.push(`/hub/manage/pages/${created.id}/edit`);
      } else {
        unwrapAction(await deleteHubPageAction(pending.page.id));
      }
      void invalidate();
      setPending(null);
    } catch (error) {
      setConfirmError(error instanceof Error ? error.message : null);
    } finally {
      setBusy(false);
    }
  };

  const shown = filterTree(mustRead ? onlyMustRead(sections) : sections, query);
  const data = tree.data;

  return (
    <ManageFrame
      actions={
        <>
          <Button
            glyph="add"
            type="button"
            loading={newPage.busy}
            onClick={() => void newPage.create()}
          >
            {t("manage.newPage")}
          </Button>
        </>
      }
    >
      {tree.isLoading ? (
        <LoadingBlock skeleton={<SkeletonRows count={8} height="h-11" />} />
      ) : tree.isError || !data ? (
        <HubLoadError
          error={tree.error}
          title={t("manage.pages.error")}
          onRetry={() => void tree.refetch()}
        />
      ) : sections.length === 0 ? (
        <EmptyState
          // The frame already fills the page, so the state grows with it to sit in the middle.
          className="flex-1"
          scene="documents"
          title={t("manage.pages.emptyTitle")}
          description={t("manage.pages.emptyLine")}
          action={
            <div className="flex gap-3">
              <Button glyph="add" type="button" onClick={() => void newSection()}>
                {t("manage.pages.newSection")}
              </Button>
              <Button
                glyph="add"
                type="button"
                variant="secondary"
                loading={newPage.busy}
                onClick={() => void newPage.create()}
              >
                {t("manage.newPage")}
              </Button>
            </div>
          }
        />
      ) : (
        <div className="flex flex-1 flex-col gap-4">
          <div className="flex max-w-[1000px] items-center gap-4">
            <p className="text-hint text-tertiary">
              {t("manage.pages.line", { sections: data.sectionCount, pages: data.pageCount })}
            </p>
            <label className="ml-auto flex cursor-pointer items-center gap-2 text-body text-primary">
              <Checkbox
                checked={mustRead}
                onCheckedChange={(on) => router.replace(on === true ? `${pathname}?mustRead=1` : pathname, { scroll: false })}
              />
              {t("manage.pages.onlyMustRead")}
            </label>
            <SearchBox
              searchIn="pages"
              className="w-60"
              value={query}
              onChange={setQuery}
              aria-label={t("manage.pages.search")}
            />
          </div>
          {shown.length === 0 ? (
            <HubState
              scene="no-results-s"
              size="s"
              className="max-w-[1000px] py-12"
              title={query.trim() ? t("manage.nothingMatches", { text: query.trim() }) : t("manage.pages.noMustRead")}
            />
          ) : (
            <PageTree
              sections={shown}
              handlers={handlers}
              renamingId={renamingId}
              setRenamingId={setRenamingId}
              expandAll={mustRead || Boolean(query.trim())}
            />
          )}
          <Button
            glyph="add"
            type="button"
            variant="ghost"
            className="w-fit"
            onClick={() => void newSection()}
          >
            {t("manage.pages.newSection")}
          </Button>
        </div>
      )}

      {pending?.kind === "appearance" && (
        <SectionAppearanceDialog
          section={pending.section}
          onClose={() => setPending(null)}
          onChange={(next) => {
            const section = pending.section;
            setSections((all) => all.map((s) => (s.id === section.id ? { ...s, ...next } : s)));
            setPending({ kind: "appearance", section: { ...section, ...next } });
            void act(() => updateHubSectionAction({ id: section.id, write: next }));
          }}
        />
      )}
      {pending?.kind === "audience" && (
        <AudienceDialog
          open
          subject="section"
          value={pending.section.audience}
          onOpenChange={(open) => !open && setPending(null)}
          onApply={(audience) =>
            void act(() =>
              updateHubSectionAction({
                id: pending.section.id,
                write: { audience, version: pending.section.version },
              }),
            )
          }
        />
      )}
      {pending?.kind === "deleteSection" && (
        <DeleteSectionDialog
          section={pending.section}
          others={sections.filter((s) => s.id !== pending.section.id)}
          onClose={() => setPending(null)}
          onDone={() => {
            setPending(null);
            void invalidate();
          }}
        />
      )}
      {pending?.kind === "moveTo" && (
        <MoveToDialog
          page={pending.page}
          sections={sections}
          onClose={() => setPending(null)}
          onMove={(sectionId) => {
            const page = pending.page;
            setPending(null);
            const target = sections.find((s) => s.id === sectionId);
            if (!target) return;
            const from = sections.find((s) => s.pages.some((p) => p.id === page.id));
            if (!from) return;
            void applyPageMove({
              kind: "move",
              pageId: page.id,
              from: { sectionId: from.id, position: from.pages.findIndex((p) => p.id === page.id) },
              request: { sectionId, position: target.pages.length },
              sections: sections.map((s) =>
                s.id === from.id
                  ? { ...s, pages: s.pages.filter((p) => p.id !== page.id) }
                  : s.id === sectionId
                    ? { ...s, pages: [...s.pages, page] }
                    : s,
              ),
            });
          }}
        />
      )}
      {(pending?.kind === "duplicate" || pending?.kind === "deletePage") && (
        <ConfirmActionModal
          isOpen
          isLoading={busy}
          errorMessage={confirmError}
          destructive={pending.kind === "deletePage" && !pending.page.everAgreed}
          title={
            pending.kind === "duplicate"
              ? t("manage.confirm.duplicateTitle", { title: pending.page.title || t("manage.untitled") })
              : t(pending.page.everAgreed ? "manage.confirm.archiveTitle" : "manage.confirm.deleteTitle", {
                  title: pending.page.title || t("manage.untitled"),
                })
          }
          description={
            pending.kind === "duplicate" ? (
              t("manage.confirm.duplicateLine")
            ) : (
              <>
                {t("manage.confirm.deleteLine")}{" "}
                {t(pending.page.everAgreed ? "manage.confirm.archiveKept" : "manage.confirm.deleteTrash")}
              </>
            )
          }
          confirmLabel={
            pending.kind === "duplicate"
              ? t("manage.menu.duplicate")
              : t(pending.page.everAgreed ? "manage.menu.archive" : "manage.confirm.deletePage")
          }
          onConfirmAction={confirmPage}
          onCancelAction={() => {
            setPending(null);
            setConfirmError(null);
          }}
        />
      )}
    </ManageFrame>
  );
};
