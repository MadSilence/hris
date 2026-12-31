"use client";

import { messageForError } from "@/lib/errors/errorMessages";
import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Archive02Icon, Delete02Icon, File02Icon, News01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import {
  Dialog,
  DialogCancel,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/desact/dialog";
import { FieldError } from "@/components/desact/field-error";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { Label } from "@/components/desact/label";
import { RequiredMark } from "@/components/ui/RequiredLabel";
import { FormError } from "@/components/feedback/FormError";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import type { RemovedItem } from "@/models/hub";
import { deleteHubPageAction, restoreHubPageAction, restoreHubPostAction } from "../actions";
import { useInvalidateHub, usePageTree, useRemovedItems } from "../hooks";
import { useHubDates } from "../shared";
import { useViewInAddress } from "@/components/utils/useViewInAddress";
import { showSuccess } from "@/lib/errors/errorToast";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { showUndoToast } from "@/lib/feedback/undoToast";

const VIEWS = ["archived", "trash"] as const;
type View = (typeof VIEWS)[number];

/** Says what came back. A page out of the archive goes back there on Undo: deleting one with agreements archives it. */
const useSayBack = (view: View) => {
  const t = useTranslations("hub");
  const tCommon = useTranslations("common");
  const invalidate = useInvalidateHub();
  return (item: RemovedItem) => {
    const name = item.title || t("manage.untitled");
    if (view === "trash") return showSuccess(t("removed.restored", { name }));
    showUndoToast({
      message: tCommon("unarchivedToast", { name, parents: "none", flows: 0 }),
      name,
      onUndo: async () => {
        unwrapAction(await deleteHubPageAction(item.id));
        await invalidate();
      },
    });
  };
};

/** "Archived" and "Trash" beside a search, each with its window. A list with nothing in it has no link. */
export const RemovedItems: React.FC<{ enabled: boolean; trashOnly?: boolean }> = ({ enabled, trashOnly = false }) => {
  const t = useTranslations("hub");
  const removed = useRemovedItems(enabled);
  const [view, setView] = useViewInAddress(VIEWS);
  const archived = trashOnly ? [] : (removed.data?.archived ?? []);
  const trash = removed.data?.trash ?? [];
  const items = view === "archived" ? archived : trash;
  const nothingThere = view !== null && removed.data !== undefined && items.length === 0;
  // Or the window would open by itself as soon as something is deleted.
  React.useEffect(() => {
    if (nothingThere) setView(null);
  }, [nothingThere, setView]);

  return (
    <>
      {(archived.length > 0 || trash.length > 0) && (
        <div className="ml-auto flex shrink-0 items-center gap-1">
          {archived.length > 0 && (
            <ViewLink icon={Archive02Icon} label={t("removed.archived")} count={archived.length} onClick={() => setView("archived")} />
          )}
          {trash.length > 0 && (
            <ViewLink icon={Delete02Icon} label={t("removed.trash")} count={trash.length} onClick={() => setView("trash")} />
          )}
        </div>
      )}
      {view && items.length > 0 && <RemovedWindow view={view} items={items} onClose={() => setView(null)} />}
    </>
  );
};

const ViewLink: React.FC<{ icon: IconSvgElement; label: string; count: number; onClick: () => void }> = ({
  icon,
  label,
  count,
  onClick,
}) => (
  <Button type="button" variant="ghost" onClick={onClick}>
    <Icon icon={icon} size="sm" />
    {label}
    <span className="font-normal text-tertiary tabular-nums">{count}</span>
  </Button>
);

const RemovedWindow: React.FC<{ view: View; items: RemovedItem[]; onClose: () => void }> = ({ view, items, onClose }) => {
  const t = useTranslations("hub");
  const invalidate = useInvalidateHub();
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [placing, setPlacing] = React.useState<RemovedItem | null>(null);
  const sayBack = useSayBack(view);
  const action = t(view === "archived" ? "removed.unarchive" : "removed.restore");

  const restore = async (item: RemovedItem) => {
    if (busyId) return;
    setError(null);
    if (item.sectionGone) {
      setPlacing(item);
      return;
    }
    setBusyId(item.id);
    try {
      unwrapAction(
        item.type === "POST"
          ? await restoreHubPostAction(item.id)
          : await restoreHubPageAction({ id: item.id, sectionId: null }),
      );
      sayBack(item);
      await invalidate();
    } catch (e) {
      setError(messageForError(e));
    } finally {
      setBusyId(null);
    }
  };

  // One window at a time: picking the section stands in for the list, which is there again afterwards.
  if (placing)
    return (
      <RestoreDialog
        page={placing}
        action={action}
        onClose={() => setPlacing(null)}
        onDone={() => {
          setPlacing(null);
          sayBack(placing);
          void invalidate();
        }}
      />
    );
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent frame="simple" className="sm:max-w-(--dialog-md)">
        <DialogTitle>{t(view === "archived" ? "removed.archived" : "removed.trash")}</DialogTitle>
        <DialogDescription className="mt-2">
          {t(view === "archived" ? "removed.archivedLine" : "removed.trashLine")}
        </DialogDescription>
        <ul className="mt-4 flex flex-col">
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-3 border-b border-divider py-3 last:border-b-0">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-control bg-mist text-secondary">
                <Icon icon={item.type === "POST" ? News01Icon : File02Icon} size="sm" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-body font-medium break-words text-primary">{item.title || t("manage.untitled")}</span>
                <RemovedLine item={item} />
              </span>
              {view === "archived" && item.agreed > 0 && (
                <Button asChild variant="ghost">
                  <Link href={`/hub/manage/pages/${item.id}/agreed`} className="no-underline" aria-label={`${t("agreed.title")}: ${item.title || t("manage.untitled")}`}>
                    {t("agreed.title")}
                  </Link>
                </Button>
              )}
              <Button
                type="button"
                variant="secondary"
                loading={busyId === item.id}
                aria-label={`${action}: ${item.title || t("manage.untitled")}`}
                onClick={() => void restore(item)}
              >
                {action}
              </Button>
            </li>
          ))}
        </ul>
        <FormError message={error} className="mt-4" />
      </DialogContent>
    </Dialog>
  );
};

const RemovedLine: React.FC<{ item: RemovedItem }> = ({ item }) => {
  const t = useTranslations("hub");
  const dates = useHubDates();
  const values = {
    section: item.sectionName ?? "",
    date: dates.short(item.removedAt) ?? "",
    by: item.removedByName ? "named" : "other",
    name: item.removedByName ?? "",
  };
  const text =
    item.daysLeft === null
      ? t("removed.archivedMeta", { ...values, count: item.agreed })
      : item.type === "POST"
        ? t("removed.postMeta", { date: values.date, by: values.by, name: values.name, days: item.daysLeft })
        : item.sectionGone
          ? t("removed.sectionGoneMeta", { section: values.section, days: item.daysLeft })
          : t("removed.pageMeta", { ...values, days: item.daysLeft });
  return <span className="text-hint break-words text-tertiary">{text}</span>;
};

/** Where a page goes when the section it was in is gone. */
const RestoreDialog: React.FC<{ page: RemovedItem; action: string; onClose: () => void; onDone: () => void }> = ({
  page,
  action,
  onClose,
  onDone,
}) => {
  const t = useTranslations("hub");
  const tree = usePageTree();
  const [sectionId, setSectionId] = React.useState<string | null>(null);
  const [missing, setMissing] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const fieldId = React.useId();

  const run = async () => {
    if (busy) return;
    if (!sectionId) {
      setMissing(true);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      unwrapAction(await restoreHubPageAction({ id: page.id, sectionId }));
      onDone();
    } catch (e) {
      setError(messageForError(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent frame="simple" className="sm:max-w-[440px]">
        <DialogTitle className="break-words">
          {t("removed.restoreTitle", { action, page: page.title || t("manage.untitled") })}
        </DialogTitle>
        <DialogDescription className="mt-2">{t("removed.restoreLine")}</DialogDescription>
        <div className="mt-5 flex flex-col gap-1.5">
          <Label htmlFor={fieldId}>{t("manage.pages.section")}<RequiredMark /></Label>
          <SearchableSelect
            id={fieldId}
            options={(tree.data?.sections ?? []).map((s) => ({ value: s.id, label: s.name }))}
            value={sectionId}
            onChange={(id) => {
              setSectionId(id);
              setMissing(false);
            }}
            placeholder={t("removed.findSection")}
            findLabel={t("removed.findSection")}
            emptyLabel={t(tree.data?.sections.length === 0 ? "removed.noSections" : "removed.noSection")}
            aria-invalid={missing}
          />
          {missing && <FieldError>{t("removed.pickSection")}</FieldError>}
        </div>
        <FormError message={error ?? (tree.isError ? t("removed.sectionsError") : null)} className="mt-4" />
        <DialogFooter className="mt-7">
          <DialogCancel onClick={() => !busy && onClose()} />
          <Button type="button" loading={busy} onClick={() => void run()}>
            {action}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
