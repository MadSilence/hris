"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Archive02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { useDisplayLocale } from "@/lib/date";
import type { ArchivedStamp } from "@/models/archive";
import { useArchivedLine } from "./ArchivedPill";

export type ArchivedItem = ArchivedStamp & {
  id: string;
  name: string;
  /** What tells it from its namesakes: an office's country, a job's family. */
  about?: string | null;
  /** Its page, where it has one. */
  href?: string;
  /** Absent for a reader who may not bring it back. */
  onUnarchive?: () => void;
  /** What else can be done with something that has no page of its own. */
  more?: React.ReactNode;
};

/**
 * "Archived {n}" at the end of a settings list's search row, and the window it opens. Not drawn while nothing is
 * archived. Bringing one back may ask first: the caller mounts that dialog beside this, so it outlives the row.
 */
export const ArchivedItems: React.FC<{
  title: string;
  /** What being archived means for these, in place of the usual line; a reader who may bring none back is not told to. */
  text?: (restorable: boolean) => string;
  items: ArchivedItem[];
  /** One of them is on its way back. */
  busy?: boolean;
}> = ({ title, text, items, busy }) => {
  const t = useTranslations("structure.shared");
  const tCommon = useTranslations("common");
  const locale = useDisplayLocale();
  const line = useArchivedLine();
  const [open, setOpen] = React.useState(false);
  // The last one came back: the next thing archived must not open the window by itself.
  if (open && items.length === 0) setOpen(false);
  if (items.length === 0) return null;
  const restorable = items.some((item) => item.onUnarchive);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-pill px-2 text-body font-medium text-secondary outline-none hover:text-primary focus-visible:shadow-focus"
      >
        <Icon icon={Archive02Icon} size="sm" className="text-tertiary" />
        {tCommon("toggles.archived")}
        <span className="font-normal text-tertiary tabular-nums">{new Intl.NumberFormat(locale).format(items.length)}</span>
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent frame="simple" className="sm:max-w-(--dialog-md)">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{text ? text(restorable) : t("archived.text", { restorable: String(restorable) })}</DialogDescription>
          </DialogHeader>
          <ul className="mt-3">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-3 border-t border-divider py-3">
                <div className="min-w-0 flex-1">
                  {item.href ? (
                    <Link
                      href={item.href}
                      className="block truncate rounded-control text-body font-medium text-primary no-underline outline-none hover:text-accent-text focus-visible:shadow-focus"
                    >
                      {item.name}
                    </Link>
                  ) : (
                    <p className="truncate text-body font-medium text-primary">{item.name}</p>
                  )}
                  <p className="truncate text-hint text-tertiary">{line(item, item.about)}</p>
                </div>
                {item.more}
                {item.onUnarchive && (
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={busy}
                    aria-label={t("archived.unarchiveNamed", { name: item.name })}
                    onClick={item.onUnarchive}
                  >
                    {t("unarchive")}
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>
    </>
  );
};
