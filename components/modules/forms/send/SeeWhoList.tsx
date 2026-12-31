"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Search01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { PersonAvatar } from "@/components/ui/PersonAvatar";
import type { AudiencePreview } from "@/models/forms";
import { compareNames } from "@/lib/compareNames";

/**
 * Who a team, a filter or Everyone reaches right now, in the Send window's place. Back returns to the window with
 * everything typed there kept: the window's state lives above this.
 */
export const SeeWhoList: React.FC<{
  preview: Pick<AudiencePreview, "count" | "people">;
  onBack: () => void;
  /** In place of "{n} people get the form", for something that is not a form. */
  title?: string;
}> = ({ preview, onBack, title }) => {
  const t = useTranslations("formsAnswers");
  const tCommon = useTranslations("common");
  const [query, setQuery] = React.useState("");
  const q = query.trim().toLocaleLowerCase();
  const people = React.useMemo(
    () =>
      [...preview.people]
        .sort((a, b) => compareNames(a.name, b.name))
        .filter((p) => !q || [p.name, p.team ?? ""].some((s) => s.toLocaleLowerCase().includes(q))),
    [preview.people, q],
  );
  const rest = preview.count - preview.people.length;

  return (
    <>
      <DialogHeader className="pr-10">
        <DialogTitle>{title ?? t("send.seeWhoTitle", { count: preview.count })}</DialogTitle>
        <DialogDescription className="sr-only">{title ?? t("send.seeWhoTitle", { count: preview.count })}</DialogDescription>
      </DialogHeader>
      <div className="flex flex-col gap-3">
        <div className="relative">
          <Icon icon={Search01Icon} size="sm" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-tertiary" />
          <Input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("send.seeWhoSearch")}
            aria-label={t("send.seeWhoSearch")}
            className="pl-9"
          />
        </div>
        <ul className="flex max-h-[360px] flex-col overflow-y-auto">
          {people.map((p) => (
            <li key={p.id} className="flex items-center gap-3 rounded-control px-2 py-2">
              <PersonAvatar name={p.name} avatarUrl={p.avatarUrl} size={28} />
              <span className="min-w-0 flex-1 truncate text-body font-medium text-primary">{p.name}</span>
              {p.team && <span className="shrink-0 truncate text-label font-normal text-tertiary">{p.team}</span>}
            </li>
          ))}
          {people.length === 0 && <li className="px-2 py-2 text-body text-tertiary">{t("send.seeWhoNoMatch", { query: query.trim() })}</li>}
          {!q && rest > 0 && <li className="px-2 py-2 text-hint text-tertiary">{t("send.andMore", { count: rest })}</li>}
        </ul>
      </div>
      <DialogFooter>
        <Button type="button" variant="secondary" onClick={onBack}>
          {tCommon("actions.back")}
        </Button>
      </DialogFooter>
    </>
  );
};
