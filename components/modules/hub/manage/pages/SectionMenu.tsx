"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Delete02Icon, PencilEdit02Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { RowAction, RowActionDestructive, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import { cn } from "@/lib/cn";
import { hubIcon } from "../../shared";
import { IconColorPicker } from "../IconColorPicker";

type Look = { icon: string | null; color: string | null };

/** What can be done with a handbook section, the same in Manage hub and on its card in the handbook. */
export const SectionMenu: React.FC<{
  label: string;
  icon: string | null;
  onRename: () => void;
  onAppearance: () => void;
  onAudience: () => void;
  onDelete: () => void;
}> = ({ label, icon, onRename, onAppearance, onAudience, onDelete }) => {
  const t = useTranslations("hub");
  // The menu must not take focus back to its kebab from the name's field.
  const renameRequested = React.useRef(false);
  return (
    <RowActionsMenu
      label={label}
      onCloseAutoFocus={(event) => {
        if (!renameRequested.current) return;
        renameRequested.current = false;
        event.preventDefault();
      }}
    >
      <RowAction
        icon={<Icon icon={PencilEdit02Icon} size="sm" />}
        onClick={() => {
          renameRequested.current = true;
          onRename();
        }}
      >
        {t("manage.menu.rename")}
      </RowAction>
      <RowAction icon={<Icon icon={hubIcon(icon)} size="sm" />} onClick={onAppearance}>
        {t("manage.menu.iconColour")}
      </RowAction>
      <RowAction icon={<Icon icon={UserGroupIcon} size="sm" />} onClick={onAudience}>
        {t("manage.menu.sectionAudience")}
      </RowAction>
      <RowActionDestructive icon={<Icon icon={Delete02Icon} size="sm" />} onClick={onDelete}>
        {t("manage.menu.deleteSection")}
      </RowActionDestructive>
    </RowActionsMenu>
  );
};

/** A section's name, or its field while it is renamed: Enter and leaving the field save, Esc drops. */
export const SectionName: React.FC<{
  name: string;
  renaming: boolean;
  onRename: (name: string | null) => void;
  children: React.ReactNode;
  className?: string;
}> = ({ name, renaming, onRename, children, className }) => {
  const t = useTranslations("hub");
  const [value, setValue] = React.useState(name);
  const field = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => setValue(name), [name, renaming]);
  // Focused after the render that closed the section menu: `autoFocus` fires while the menu still holds focus, and the
  // blur of the menu taking it back is not the reader leaving the field.
  const ready = React.useRef(false);
  React.useEffect(() => {
    ready.current = false;
    if (!renaming) return;
    const id = window.setTimeout(() => {
      field.current?.focus();
      ready.current = true;
    }, 0);
    return () => window.clearTimeout(id);
  }, [renaming]);
  if (!renaming) return children;
  return (
    <input
      ref={field}
      autoFocus
      aria-label={t("manage.pages.sectionName")}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onFocus={(e) => e.currentTarget.select()}
      onKeyDown={(e) => {
        if (e.key === "Enter") onRename(value.trim() || null);
        if (e.key === "Escape") onRename(null);
      }}
      onBlur={() => ready.current && onRename(value.trim() || null)}
      className={cn(
        "h-7 min-w-0 flex-1 rounded-control border border-accent bg-card px-2 text-body font-semibold text-primary outline-none shadow-focus",
        className,
      )}
    />
  );
};

/** A section's icon and colour: each pick is saved at once, the window stays. */
export const SectionAppearanceDialog: React.FC<{
  section: Look & { name: string };
  onChange: React.ComponentProps<typeof IconColorPicker>["onChange"];
  onClose: () => void;
}> = ({ section, onChange, onClose }) => {
  const t = useTranslations("hub");
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent size="sm" className="w-auto">
        <DialogHeader>
          <DialogTitle>{t("manage.menu.iconColour")}</DialogTitle>
          <DialogDescription className="sr-only">{section.name}</DialogDescription>
        </DialogHeader>
        <IconColorPicker icon={section.icon} color={section.color} onChange={onChange} />
      </DialogContent>
    </Dialog>
  );
};
