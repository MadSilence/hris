"use client";

import { useState, type FC, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { PersonFace, type LinePerson } from "@/components/ui/PersonLine";
import { PersonName } from "@/components/ui/PersonName";
import { SettingsSearchRow } from "@/components/ui/SettingsSheet";
import { cn } from "@/lib/cn";
import { displayName } from "@/models/user/personName";

export type PeopleRow = {
  person: LinePerson;
  /** At the row's end: what sets the person apart. */
  about?: ReactNode;
  /** Opens the person's own window; without it the name leads to their profile. */
  open?: { label: string; onClick: () => void };
  /** The ×; a row that may not be taken away has none. */
  remove?: { label: string; onClick: () => void };
};

/** People named in a settings section: a search with the add button beside it, then a line each. */
export const PeopleRows: FC<{
  rows: PeopleRow[];
  /** Said in place of the search while there is nobody. */
  empty: string;
  /** Absent for a reader who may add nobody. */
  add?: { label: string; onClick: () => void };
}> = ({ rows, empty, add }) => {
  const t = useTranslations("attendance");
  const tCommon = useTranslations("common");
  const [query, setQuery] = useState("");
  const words = query.trim().toLocaleLowerCase();
  const shown = words ? rows.filter(({ person }) => displayName(person).toLocaleLowerCase().includes(words)) : rows;

  const button = add && (
    <Button type="button" glyph="add" variant="secondary" onClick={add.onClick}>
      {add.label}
    </Button>
  );

  if (rows.length === 0) {
    return (
      <div className="flex min-h-9 items-center justify-between gap-4">
        <p className="text-body text-secondary">{empty}</p>
        {button}
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {add && (
        <SettingsSearchRow
          find={t("workingHours.find")}
          query={query}
          onQuery={setQuery}
          tools={button}
          className="min-h-11 gap-x-2.5 px-0 py-1"
        />
      )}
      {shown.length === 0 ? (
        <p className="border-t border-divider py-4 text-body text-tertiary">
          {tCommon("emptyState.nothingCalled", { query: query.trim() })}
        </p>
      ) : (
        <ul className={cn("divide-y divide-divider", add && "border-t border-divider")}>
          {shown.map(({ person, about, open, remove }) => (
            <li key={person.id} className="flex min-h-13 items-center gap-2.5 py-1.5">
              {open ? (
                <button
                  type="button"
                  aria-label={open.label}
                  onClick={open.onClick}
                  className="group flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-control text-left outline-none focus-visible:shadow-focus"
                >
                  <PersonFace person={person} className="size-7" />
                  <span className="min-w-0 flex-1 truncate text-body font-semibold text-primary transition-colors group-hover:text-accent-text">
                    {displayName(person)}
                  </span>
                  {about}
                </button>
              ) : (
                <>
                  <PersonFace person={person} className="size-7" />
                  <span className="min-w-0 flex-1 truncate">
                    <PersonName id={person.id} name={displayName(person)} className="text-body font-semibold text-primary" />
                  </span>
                  {about}
                </>
              )}
              {remove && (
                <Button type="button" variant="ghost" size="icon-sm" aria-label={remove.label} onClick={remove.onClick}>
                  <Icon icon={Cancel01Icon} size="sm" className="text-tertiary" />
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
