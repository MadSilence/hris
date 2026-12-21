"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ArrowDown01Icon, BookOpen01Icon, News01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/desact/dropdown-menu";
import { Icon, type IconSvgElement } from "@/components/desact/icon";

const MenuRow: React.FC<{ icon: IconSvgElement; name: string; hint: string; onSelect: () => void }> = ({ icon, name, hint, onSelect }) => (
  <DropdownMenuItem onSelect={onSelect} className="h-auto items-start gap-3 p-2.5 whitespace-normal">
    <Icon icon={icon} size="sm" className="size-[18px] text-secondary" />
    <span className="flex min-w-0 flex-col gap-0.5">
      <span className="text-body font-medium">{name}</span>
      <span className="text-hint text-tertiary">{hint}</span>
    </span>
  </DropdownMenuItem>
);

/**
 * The hub's one New button. Whoever may post news and edit the handbook gets a menu of the two; whoever may do one
 * gets that one as a plain button — a menu of one item is not offered; whoever may do neither gets nothing.
 */
export const HubNewButton: React.FC<{
  canNews: boolean;
  canHandbook: boolean;
  busy?: boolean;
  onNewPost: () => void;
  onNewPage: () => void;
}> = ({ canNews, canHandbook, busy = false, onNewPost, onNewPage }) => {
  const t = useTranslations("hub");
  if (canNews && canHandbook) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" loading={busy} className="gap-2 pr-2.5">
            {t("home.new")}
            <Icon icon={ArrowDown01Icon} size="sm" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" aria-label={t("home.newMenuLabel")} className="w-[300px] p-1.5">
          <MenuRow icon={News01Icon} name={t("home.newNewsPost")} hint={t("home.newNewsPostHint")} onSelect={onNewPost} />
          <MenuRow icon={BookOpen01Icon} name={t("home.newHandbookPage")} hint={t("home.newHandbookPageHint")} onSelect={onNewPage} />
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }
  if (canNews) {
    return (
      <Button type="button" glyph="add" onClick={onNewPost}>
        {t("home.newPost")}
      </Button>
    );
  }
  if (canHandbook) {
    return (
      <Button type="button" glyph="add" loading={busy} onClick={onNewPage}>
        {t("home.newPage")}
      </Button>
    );
  }
  return null;
};
