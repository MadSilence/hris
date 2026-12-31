"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { PlusSignIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { IconTile } from "./hubVisuals";

/** A handbook section's card: its head, then rows. */
export const SECTION_CARD = "flex flex-col gap-1 rounded-panel bg-subtle p-4";
/** The cards side by side, as many as fit. */
export const SECTION_GRID = "grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3";

/** A card's header: the section's tile, then its name and count, over a hairline. */
export const SectionHead: React.FC<{
  icon: Parameters<typeof IconTile>[0]["icon"];
  color: string | null;
  dot?: boolean;
  menu?: React.ReactNode;
  children: React.ReactNode;
}> = ({ icon, color, dot, menu, children }) => (
  <div className="flex items-center gap-3 border-b border-divider pb-3">
    <IconTile icon={icon} color={color} size={36} dot={dot} />
    <div className="flex min-w-0 flex-1 flex-col gap-0.5">{children}</div>
    {menu}
  </div>
);

/** "New page" at the end of a card: a row the size of a page's, in the accent. */
export const NewPageRow: React.FC<{ onClick: () => void }> = ({ onClick }) => {
  const t = useTranslations("hub");
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-8 w-full items-center gap-2 rounded-control px-1.5 text-body font-medium text-accent hover:bg-card"
    >
      <Icon icon={PlusSignIcon} size="sm" />
      {t("manage.newPage")}
    </button>
  );
};

/** The dashed card after the last section. */
export const NewSectionTile: React.FC<{ onClick: () => void }> = ({ onClick }) => {
  const t = useTranslations("hub");
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-30 items-center justify-center gap-2 self-stretch rounded-panel border border-dashed border-field p-4 text-body font-medium text-secondary hover:bg-subtle"
    >
      <Icon icon={PlusSignIcon} size="sm" />
      {t("manage.pages.newSection")}
    </button>
  );
};
