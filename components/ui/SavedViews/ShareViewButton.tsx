"use client";

import { FC, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Copy01Icon, Link01Icon, Share05Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { ShareDialog, ShareLinkRow } from "@/components/ui/ShareDialog";
import { showError, showSuccess } from "@/lib/errors/errorToast";

type Props = {
  /** The link: this page's address with the state on screen. */
  href: () => string;
  /** The picked view's name, for the title; without one the window shares "this view". */
  name?: string | null;
  /** The page's own sentence over the summary. */
  description: string;
  /** What the link keeps: the view's pill, the filter chips, the page's own (the calendar's period). */
  children: ReactNode;
  /** The mark of a first-time hint about this button. */
  hint?: { "data-hint": string };
};

/**
 * Share on a page of saved views: the product's Share window with the address as its one link. A view has no grants,
 * so there are no people in it; the link carries no right — the receiver's own access decides what it shows them.
 */
export const ShareViewButton: FC<Props> = ({ href, name, description, children, hint }) => {
  const t = useTranslations("share");
  const [open, setOpen] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(new URL(href(), window.location.origin).toString());
      showSuccess(t("copied"));
    } catch {
      // Not the browser's own refusal text: ours. The state is in the address bar, so the link can be copied by hand.
      showError(new Error(t("copyFailed")));
    }
  };

  return (
    <>
      <Button type="button" {...hint} variant="secondary" onClick={() => setOpen(true)}>
        <Icon icon={Share05Icon} size="sm" />
        {t("button")}
      </Button>
      <ShareDialog
        open={open}
        onOpenChange={setOpen}
        title={name ? t("title", { name }) : t("titleView")}
        link={
          <ShareLinkRow
            icon={Link01Icon}
            title={t("viewLink")}
            hint={description}
            actions={
              <Button type="button" variant="secondary" size="sm" onClick={() => void copy()}>
                <Icon icon={Copy01Icon} size="sm" />
                {t("copy")}
              </Button>
            }
          >
            <div className="flex flex-wrap gap-1.5 pl-11">{children}</div>
          </ShareLinkRow>
        }
      />
    </>
  );
};
