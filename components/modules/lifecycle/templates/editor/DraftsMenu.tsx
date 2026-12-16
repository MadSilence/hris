"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/desact/popover";
import type { DraftReason } from "@/models/lifecycle";

export type DraftEntry = { key: string; title: string; person: string; reason: DraftReason };

/** "{n} draft tasks": the unfinished tasks, each with what it lacks; one opens its task window. */
export function DraftsMenu({ drafts, onOpenAction }: { drafts: DraftEntry[]; onOpenAction: (key: string) => void }) {
  const t = useTranslations("lifecycle");
  const [open, setOpen] = React.useState(false);
  if (drafts.length === 0) return null;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" variant="secondary" size="sm" className="border-dashed">
          {t("templateEditor.draftsButton", { count: drafts.length })}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-1">
        <div className="px-2.5 pb-1 pt-2">
          <p className="text-body font-medium text-primary">{t("templateEditor.draftsTitle", { count: drafts.length })}</p>
          <p className="text-hint text-tertiary">{t("templateEditor.draftsNote")}</p>
        </div>
        <ul className="max-h-72 overflow-y-auto">
          {drafts.map((d) => (
            <li key={d.key}>
              <button
                type="button"
                onClick={() => { setOpen(false); onOpenAction(d.key); }}
                className="flex w-full flex-col items-start rounded-control px-2.5 py-1.5 text-left hover:bg-subtle"
              >
                <span className="text-body text-primary">{d.title}</span>
                <span className="text-hint text-tertiary">
                  {t("templateEditor.draftsLine", { person: d.person, missing: t(`templateEditor.missing.${d.reason}`) })}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
