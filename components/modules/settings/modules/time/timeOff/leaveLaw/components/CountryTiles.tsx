"use client";

import { useMemo, useState, type FC } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import type { LeaveLawCountryDTO } from "@/api/modules/timeOff/leaveLaw/dto";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { NoResults } from "@/components/feedback/EmptyState";
import { SearchField } from "@/components/ui/SearchField";
import { useDisplayLanguage } from "@/lib/date";
import { countryName } from "@/models/attribute/managedCatalogs";
import { LawFlag } from "./LawFlag";

/** The countries with ready policies: the company's own first, the rest behind a button. */
export const CountryTiles: FC<{ countries: LeaveLawCountryDTO[]; onPick: (countryCode: string) => void }> = ({ countries, onPick }) => {
  const t = useTranslations("timeOff.law.countries");
  const language = useDisplayLanguage();
  const named = useMemo(
    () => countries.map((one) => ({ ...one, name: countryName(one.countryCode, language) })).sort((a, b) => a.name.localeCompare(b.name, language)),
    [countries, language],
  );
  const own = named.filter((one) => one.own);
  const [showAll, setShowAll] = useState(own.length === 0);
  const [query, setQuery] = useState("");
  const wanted = query.trim().toLocaleLowerCase(language);
  const found = named.filter((one) => one.name.toLocaleLowerCase(language).includes(wanted));

  const tiles = (list: typeof named, label: string) => (
    <ul aria-label={label} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((one) => (
        <li key={one.countryCode} className="relative flex items-center gap-3.5 rounded-panel border border-divider bg-card px-4.5 py-4 hover:bg-accent-subtle">
          <LawFlag countryCode={one.countryCode} size="lg" />
          <span className="flex min-w-0 flex-1 flex-col">
            <button
              type="button"
              onClick={() => onPick(one.countryCode)}
              className="truncate text-left text-record font-semibold text-primary outline-none after:absolute after:inset-0 after:rounded-panel focus-visible:after:shadow-focus"
            >
              {one.name}
            </button>
            <span className="text-label font-normal text-tertiary">{t("policies", { count: one.policies.length })}</span>
          </span>
          <Icon icon={ArrowRight01Icon} size="sm" className="shrink-0 text-tertiary" />
        </li>
      ))}
    </ul>
  );

  return (
    <div className="flex flex-col gap-5">
      {own.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h3 className="text-label text-primary">{t("own")}</h3>
          {tiles(own, t("own"))}
        </section>
      ) : null}
      {showAll ? (
        <section className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-label text-primary">
              {t("all")} <span className="ml-1 font-normal text-tertiary">{named.length}</span>
            </h3>
            <SearchField value={query} onChange={setQuery} className="w-full sm:w-65" />
          </div>
          <div className="max-h-[330px] min-h-40 overflow-y-auto">
            {found.length > 0 ? tiles(found, t("all")) : <NoResults variant="panel" title={t("nothing", { query: query.trim() })} />}
          </div>
        </section>
      ) : (
        <Button type="button" variant="secondary" className="self-start" onClick={() => setShowAll(true)}>{t("showAll")}</Button>
      )}
    </div>
  );
};
