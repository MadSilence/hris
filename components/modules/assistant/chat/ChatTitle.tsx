"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";

/** The chat's name in a header; a click makes it a field, Enter or leaving keeps the new name, Esc drops it. */
export const ChatTitle: React.FC<{
  title: string;
  canRename: boolean;
  onRename: (title: string) => void;
  /** Opens as a field — Rename chosen from a menu. */
  startEditing?: boolean;
  className?: string;
}> = ({ title, canRename, onRename, startEditing = false, className }) => {
  const t = useTranslations("assistant.panel");
  const [editing, setEditing] = React.useState(startEditing);
  const [draft, setDraft] = React.useState(title);
  React.useEffect(() => setDraft(title), [title]);

  if (editing) {
    return (
      <input
        autoFocus
        value={draft}
        aria-label={t("renameChat")}
        onChange={(event) => setDraft(event.target.value)}
        onFocus={(event) => event.target.select()}
        onBlur={() => {
          onRename(draft);
          setEditing(false);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur();
          if (event.key === "Escape") {
            event.stopPropagation();
            setDraft(title);
            setEditing(false);
          }
        }}
        className="h-8 min-w-0 flex-1 rounded-control border border-accent px-2 text-card-title text-primary shadow-focus outline-none"
      />
    );
  }
  return (
    <button
      type="button"
      disabled={!canRename}
      onClick={() => setEditing(true)}
      title={canRename ? t("renameChat") : undefined}
      className={cn(
        "h-8 min-w-0 flex-1 truncate rounded-control px-2 text-left text-card-title text-primary outline-none enabled:hover:bg-subtle focus-visible:shadow-focus",
        className,
      )}
    >
      {title}
    </button>
  );
};
