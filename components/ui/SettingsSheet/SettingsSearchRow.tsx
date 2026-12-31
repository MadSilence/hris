"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Cancel01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";

/** The search at the top of a settings sheet. Escape and the × clear it. */
export const SettingsSearchRow: React.FC<{
  find: string;
  query: string;
  onQuery: (query: string) => void;
  disabled?: boolean;
  /** Right after a short search; `tools` then stand at the row's end. */
  beside?: React.ReactNode;
  /** At the end of the row. */
  tools?: React.ReactNode;
  className?: string;
}> = ({ find, query, onQuery, disabled, beside, tools, className }) => {
  const t = useTranslations("common");
  return (
    <div className={cn("flex min-h-16 flex-wrap items-center gap-x-4 gap-y-2 px-[34px] py-2", className)}>
      <Icon icon={Search01Icon} size="md" className="shrink-0 text-tertiary" />
      <input
        type="text"
        inputMode="search"
        disabled={disabled}
        value={query}
        onChange={(event) => onQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== "Escape" || !query) return;
          event.preventDefault();
          onQuery("");
        }}
        placeholder={find}
        aria-label={find}
        className={cn(
          "min-w-32 bg-transparent text-settings-search text-primary outline-none placeholder:text-tertiary",
          beside ? "w-36" : "flex-1",
        )}
      />
      {query && (
        <Button type="button" variant="ghost" size="icon-sm" aria-label={t("actions.clear")} onClick={() => onQuery("")}>
          <Icon icon={Cancel01Icon} size="sm" />
        </Button>
      )}
      {beside}
      {beside ? <div className="ml-auto flex flex-wrap items-center gap-x-4 gap-y-2">{tools}</div> : tools}
    </div>
  );
};
