"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { LockIcon } from "@hugeicons/core-free-icons";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/desact/dialog";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";

type ShareDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** "Share “Headcount by department”" — the caller names what is shared. */
  title: string;
  /** The people field and the list; absent where a thing has no grants (a saved view, the calendar). */
  people?: React.ReactNode;
  /** The one row for the link. */
  link?: React.ReactNode;
  /** A question asked before a link is made; while set it takes Share's place, never a second layer. */
  confirm?: React.ReactNode;
};

/**
 * The product's one Share window: every change applies at once, so there is no footer. What is shared decides what
 * goes in it — grants for a report, an address for a saved view.
 */
export const ShareDialog: React.FC<ShareDialogProps> = ({ open, onOpenChange, title, people, link, confirm }) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    {confirm ? (
      <DialogContent size="sm" hideClose className="gap-0 rounded-simple-dialog">
        {confirm}
      </DialogContent>
    ) : (
      <DialogContent className="gap-0 rounded-simple-dialog" aria-describedby={undefined}>
        <DialogTitle className="truncate pr-10">{title}</DialogTitle>
        {people ? <div className="mt-4">{people}</div> : null}
        {link ? (
          <>
            {people ? <div className="my-2 h-px bg-divider" /> : <div className="mt-4" />}
            {link}
          </>
        ) : null}
        <ShareAccessNote />
      </DialogContent>
    )}
  </Dialog>
);

/** The lock line under every Share window: a share carries no right of its own. */
export const ShareAccessNote: React.FC = () => {
  const t = useTranslations("share");
  return (
    <p className="mt-3 flex items-center gap-1.5 text-hint text-tertiary">
      <Icon icon={LockIcon} size="sm" className="shrink-0" />
      {t("access")}
    </p>
  );
};

/** The one row for a link: a tile, what it is, one line about it, and its actions on the right. */
export const ShareLinkRow: React.FC<{
  icon: React.ComponentProps<typeof Icon>["icon"];
  /** The link is live: the tile takes the accent. */
  active?: boolean;
  title: string;
  hint?: React.ReactNode;
  actions?: React.ReactNode;
  /** Under the row: what the link keeps, a date being picked. */
  children?: React.ReactNode;
}> = ({ icon, active, title, hint, actions, children }) => (
  <div className="flex flex-col gap-2">
    <div className="flex min-h-14 items-center gap-3">
      <span
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-control",
          active ? "bg-accent-subtle text-accent-text" : "bg-mist text-secondary",
        )}
      >
        <Icon icon={icon} size="sm" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <b className="truncate text-body font-medium text-primary">{title}</b>
        {hint ? <span className="text-hint text-tertiary">{hint}</span> : null}
      </span>
      {actions ? <span className="flex shrink-0 items-center gap-2">{actions}</span> : null}
    </div>
    {children}
  </div>
);

/** A question that takes Share's place: Cancel returns to Share. */
export const ShareConfirm: React.FC<{
  title: string;
  children: React.ReactNode;
  confirmLabel: string;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}> = ({ title, children, confirmLabel, busy, onCancel, onConfirm }) => {
  const t = useTranslations("common");
  return (
    <>
      <DialogTitle>{title}</DialogTitle>
      <DialogDescription asChild>
        <div className="mt-2 flex flex-col gap-2 text-body text-secondary">{children}</div>
      </DialogDescription>
      <div className="mt-6 flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={busy}>
          {t("actions.cancel")}
        </Button>
        <Button type="button" onClick={onConfirm} loading={busy}>
          {confirmLabel}
        </Button>
      </div>
    </>
  );
};
