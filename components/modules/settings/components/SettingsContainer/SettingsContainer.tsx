"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Cancel01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { useAccess } from "@/components/auth/useAccess";
import { Icon } from "@/components/desact/icon";
import { ErrorState } from "@/components/feedback/ErrorState";
import { NotFoundPage } from "@/components/feedback/NotFoundPage";
import { Illustration } from "@/components/illustrations";
import { useUserSettings } from "@/components/modules/userSettings/hooks";
import { canSeeSettingsItem, settingsGroups } from "@/components/modules/settings/config/settings.config";
import { useAttributeGroups } from "@/components/modules/settings/modules/attributes/hooks/AttributeGroup/useAttributeGroups";
import { findSettings, matchAt, type SettingsFind } from "@/components/modules/settings/utils/findSettings";
import { canAccess } from "@/models/access";
import { cn } from "@/lib/cn";
import { PAGE_WORDS, splitWords } from "@/lib/pageWords";
import { WhatsNewBar } from "./WhatsNewBar";

const FIELDS_PAGE = "/settings/people/attributes";

/** How many of `count` cells a row holds, so a reader with two groups gets two columns and not two of four. */
const SHARED_COLUMNS = ["", "", "@min-[640px]/page:grid-cols-2", "@min-[860px]/page:grid-cols-3", "@min-[640px]/page:grid-cols-2 @min-[1000px]/page:grid-cols-4"];
const FEATURE_COLUMNS = ["", "", "@min-[640px]/page:grid-cols-2", "@min-[640px]/page:grid-cols-3"];
/** The sheet is as wide as its groups need. */
const SHEET_WIDTH = ["max-w-[734px]", "max-w-[734px]", "max-w-[734px]", "max-w-[957px]", "max-w-[1180px]"];

const Bar: React.FC<{ className: string }> = ({ className }) => (
  <span aria-hidden className={cn("shimmer block rounded-control bg-mist", className)} />
);

const LoadingSheet: React.FC = () => {
  const t = useTranslations("common");
  return (
    <div role="status" aria-label={t("states.loadingShort")}>
      <div className="flex h-[72px] items-center gap-3.5 border-b border-divider px-[34px]">
        <Bar className="size-[22px]" />
        <Bar className="h-[18px] w-[140px]" />
      </div>
      <div className={cn("grid gap-px bg-divider", SHARED_COLUMNS[4])}>
        {[0, 1, 2, 3].map((group) => (
          <div key={group} className="flex flex-col gap-[26px] bg-card px-[34px] pt-[34px] pb-[30px]">
            <div className="flex items-center gap-3">
              <Bar className="size-[22px]" />
              <Bar className="h-[18px] w-[120px]" />
            </div>
            {["w-24", "w-[120px]", "w-[150px]", "w-[110px]"].map((width) => <Bar key={width} className={cn("h-3.5", width)} />)}
          </div>
        ))}
      </div>
    </div>
  );
};

/** The Settings home: every setting this person may open, found by looking or by typing. */
const SettingsContainer: React.FC = () => {
  const { access, loading, unavailable, error, refresh } = useAccess();
  const t = useTranslations("settings");
  const tNav = useTranslations("navigation");
  const tSearch = useTranslations("search");
  const [term, setTerm] = React.useState("");
  const typed = term.trim();

  const seesFields = canAccess({ access, resource: "PEOPLE.ATTRIBUTES", action: "VIEW" });
  // Asked for once somebody types: the home itself does not show the fields.
  const fields = useAttributeGroups({ enabled: seesFields && typed !== "" });

  const attendanceOn = useUserSettings().data?.attendanceOn !== false;
  const groups = React.useMemo(
    () =>
      settingsGroups
        .map((group) => ({ ...group, items: group.items.filter((item) => canSeeSettingsItem(access, item, attendanceOn)) }))
        // A group of nothing but "Soon" has nothing to open.
        .filter((group) => group.items.some((item) => item.href)),
    [access, attendanceOn],
  );
  const shared = groups.filter((group) => !group.feature);
  const features = groups.filter((group) => group.feature);

  const all = React.useMemo<SettingsFind[]>(
    () =>
      groups.flatMap((group) =>
        group.items.flatMap((item) => {
          if (!item.href) return [];
          const { href } = item;
          const groupName = tNav(group.titleKey);
          const place = t("hub.place", { group: groupName, page: tNav(item.labelKey) });
          const other = PAGE_WORDS[href as keyof typeof PAGE_WORDS];
          const words = other && splitWords(tSearch(`pages.words.${other}`));
          const inside = (label: string): SettingsFind => ({ label, href, icon: group.icon, place });
          return [
            { label: tNav(item.labelKey), href, icon: group.icon, place: groupName, words },
            ...(item.finds ?? []).map((key) => inside(tNav(key))),
            ...(href === FIELDS_PAGE ? (fields.data ?? []).flatMap((section) => section.attributes.map((field) => inside(field.name))) : []),
          ];
        }),
      ),
    [groups, fields.data, t, tNav, tSearch],
  );
  const found = findSettings(all, typed);

  if (unavailable) {
    return (
      <div className="flex min-h-(--page-fill-height) flex-col justify-center">
        <ErrorState error={error} title={t("hub.errorTitle")} message={t("hub.errorText")} onRetry={() => void refresh()} />
      </div>
    );
  }

  if (!loading && groups.length === 0) return <NotFoundPage />;

  const width = loading ? SHEET_WIDTH[4] : SHEET_WIDTH[Math.min(4, Math.max(shared.length, features.length))];

  return (
    <div className="flex flex-col">
      <h1 className="mt-16 text-center text-settings-home text-accent-text">{t("hub.title")}</h1>
      <div className={cn("mx-auto mt-7 w-full", width)}>
        <div className="overflow-hidden rounded-report border border-divider bg-card shadow-popover">
          {loading ? (
            <LoadingSheet />
          ) : (
            <>
              <div className="flex h-[72px] items-center gap-3.5 border-b border-divider px-[34px]">
                <Icon icon={Search01Icon} className="size-[22px] shrink-0 text-tertiary" />
                <input
                  type="text"
                  value={term}
                  onChange={(event) => setTerm(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") setTerm("");
                  }}
                  aria-label={t("hub.find")}
                  placeholder={t("hub.find")}
                  autoComplete="off"
                  className="min-w-0 flex-1 bg-transparent text-settings-find text-primary outline-none placeholder:text-tertiary"
                />
                {term && (
                  <button
                    type="button"
                    aria-label={t("hub.clear")}
                    onClick={() => setTerm("")}
                    className="cursor-pointer rounded-control text-tertiary outline-none hover:text-primary focus-visible:shadow-focus"
                  >
                    <Icon icon={Cancel01Icon} size="md" />
                  </button>
                )}
              </div>
              {typed ? (
                <div className="flex min-h-[562px] flex-col px-4 py-2">
                  {found.length > 0 ? (
                    <ul aria-label={t("hub.results")}>
                      {found.map((find) => (
                        <li key={`${find.place}/${find.label}`}>
                          <Found find={find} term={typed} />
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div role="status" className="m-auto flex flex-col items-center px-6 text-center">
                      <Illustration scene="no-results-s" size="s" />
                      <h2 className="mt-3.5 text-section-title text-primary">{t("hub.nothingTitle", { query: typed })}</h2>
                      <p className="mt-1 text-body text-secondary">{t("hub.nothingText")}</p>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  {shared.length > 0 && (
                    <div className={cn("grid gap-px bg-divider", SHARED_COLUMNS[shared.length])}>
                      {shared.map((group) => <Group key={group.id} group={group} />)}
                    </div>
                  )}
                  {features.length > 0 && (
                    <div className={cn("grid gap-px bg-divider", shared.length > 0 && "border-t border-divider", FEATURE_COLUMNS[Math.min(3, features.length)])}>
                      {features.map((group) => <Group key={group.id} group={group} />)}
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>
        {!loading && <WhatsNewBar />}
      </div>
    </div>
  );
};

const Group: React.FC<{ group: (typeof settingsGroups)[number] }> = ({ group }) => {
  const t = useTranslations("settings");
  const tNav = useTranslations("navigation");
  const id = React.useId();
  const row = cn(
    "flex items-center gap-2.5 rounded-tint px-3.5",
    group.feature ? "h-8 text-body leading-[22px] text-secondary" : "h-[42px] text-record text-primary",
  );
  return (
    <section aria-labelledby={id} className={cn("bg-card px-5", group.feature ? "pt-7 pb-3.5" : "pt-[34px] pb-[26px]")}>
      <div className={cn("flex items-center px-3.5", group.feature ? "gap-2.5" : "mb-3 gap-3")}>
        <Icon icon={group.icon} className={cn("shrink-0 text-accent-text", group.feature ? "size-5" : "size-[22px]")} />
        <h2 id={id} className={cn("text-primary", group.feature ? "font-heading text-card-title" : "text-section-title")}>
          {tNav(group.titleKey)}
        </h2>
      </div>
      <ul className={group.feature ? "mt-0.5" : undefined}>
        {group.items.map((item) => (
          <li key={item.labelKey}>
            {item.href ? (
              <Link
                href={item.href}
                className={cn(row, "no-underline outline-none hover:bg-accent-subtle hover:text-accent-text focus-visible:shadow-focus")}
              >
                {tNav(item.labelKey)}
              </Link>
            ) : (
              <span className={cn(row, "text-tertiary")}>
                {tNav(item.labelKey)}
                <span className="rounded-pill bg-mist px-2 py-0.5 text-hint font-medium text-secondary">{t("hub.soon")}</span>
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
};

const Found: React.FC<{ find: SettingsFind; term: string }> = ({ find, term }) => {
  const at = matchAt(find.label, term);
  const end = at < 0 ? 0 : at + term.length;
  return (
    <Link
      href={find.href}
      className="flex h-[60px] items-center gap-3.5 border-b border-divider px-[18px] no-underline outline-none hover:rounded-tint hover:border-transparent hover:bg-accent-subtle focus-visible:rounded-tint focus-visible:shadow-focus"
    >
      <Icon icon={find.icon} size="md" className="shrink-0 text-accent-text" />
      <span className="min-w-0 flex-1 truncate text-record text-primary">
        {find.label.slice(0, Math.max(at, 0))}
        <span className="font-medium">{find.label.slice(Math.max(at, 0), end)}</span>
        {find.label.slice(end)}
      </span>
      <span className="shrink-0 text-label font-normal text-tertiary">{find.place}</span>
    </Link>
  );
};

export default SettingsContainer;
