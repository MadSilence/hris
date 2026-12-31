"use client";

import { navigationOptions } from "@/lib/navigation/postLink";
import React, { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowDown01Icon, FileTextIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/desact/command";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/desact/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import { AccountStatusBadge, UserStatusBadge } from "@/components/ui/StatusBadge";
import { ErrorState } from "@/components/feedback/ErrorState";
import { NoResults } from "@/components/feedback/EmptyState";
import { useAccess } from "@/components/auth";
import { useUserSettings } from "@/components/modules/userSettings/hooks";
import { useDebouncedValue } from "@/components/hooks/useDebouncedValue";
import { MIN_SEARCH_LENGTH, QUICK_SEARCH_LIMIT, useGlobalSearch } from "@/components/modules/search/hooks";
import {
  buildSearchPages,
  matchSearchActions,
  matchSearchPages,
  mayRunSearchAction,
  SEARCH_ACTIONS,
  SEARCH_KIND_LABELS,
  searchItemHref,
  type SearchActionId,
  type SearchPage,
  type SearchWindowId,
} from "@/components/modules/search/utils";
import { useOptionalCurrentUserId } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { useEmployeeTimeOffBalancesByUser } from "@/components/modules/timeOff/balances/hooks/useEmployeeTimeOffBalancesByUser";
import { isActiveStatus } from "@/models/user/status";
import type { SearchGroup, SearchItem, SearchKind } from "@/models/search";
import { NodRing } from "@/components/desact/nod";
import { useSkillsFieldId } from "@/components/modules/publicProfile/hooks";
import { initialsOf } from "@/models/user/personName";

const DEBOUNCE_MS = 200;

// The windows load when one is asked for: the shell carries search, not every window it can open.
const SearchActionWindow = dynamic(() => import("../SearchActions/SearchActionWindow"), { ssr: false });

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The app's own destinations, as the sidebar offers them to this reader. */
  appPages: SearchPage[];
};

/**
 * The quick-search window (no results page). Built from the command kit's parts, not `CommandDialog`, which cannot
 * turn off cmdk's filtering — the server has already chosen and ordered the hits. Which kinds appear is the server's
 * answer.
 */
export const QuickSearchDialog: React.FC<Props> = ({ open, onOpenChange, appPages }) => {
  const [term, setTerm] = useState("");
  const [expanded, setExpanded] = useState<SearchKind[]>([]);
  const [pagesExpanded, setPagesExpanded] = useState(false);
  const router = useRouter();
  const { access } = useAccess();
  const t = useTranslations("search");
  const tCommon = useTranslations("common");
  const tSettings = useTranslations("navigation");

  const debounced = useDebouncedValue(term, DEBOUNCE_MS);
  const search = useGlobalSearch(debounced, expanded);
  // A skill opens People filtered by the Skills field, so the field is looked up as soon as the window opens.
  const skillsFieldId = useSkillsFieldId(open);

  const attendanceOn = useUserSettings().data?.attendanceOn !== false;
  const allPages = useMemo(
    () =>
      buildSearchPages(appPages, access, {
        label: (key) => tSettings(key),
        section: (group) => t("pages.settingsSection", { group }),
        words: (key) => t(`pages.words.${key}`),
      }, attendanceOn),
    [appPages, access, t, tSettings, attendanceOn],
  );
  const pages = useMemo(() => matchSearchPages(allPages, term), [allPages, term]);

  // Requesting time off is offered only to someone with a balance to request from, as on Home.
  const userId = useOptionalCurrentUserId();
  const balances = useEmployeeTimeOffBalancesByUser({ userId: open ? (userId ?? "") : "" });
  const hasLeaveBalance = (balances.data ?? []).length > 0;
  const actions = useMemo(
    () =>
      matchSearchActions(
        SEARCH_ACTIONS.filter(
          (action) => mayRunSearchAction(action.id, access, { hasLeaveBalance }) && (action.id !== "myTimeOff" || Boolean(userId)),
        ).map((action) => ({
          ...action,
          label: t(`do.actions.${action.id}.label`),
          hint: t(`do.actions.${action.id}.hint`),
        })),
        term,
      ),
    [access, hasLeaveBalance, userId, t, term],
  );
  const [running, setRunning] = useState<SearchWindowId | null>(null);

  const reset = () => {
    setTerm("");
    setExpanded([]);
    setPagesExpanded(false);
  };

  const handleOpenChange = (next: boolean) => {
    if (!next) reset();
    onOpenChange(next);
  };

  const go = (href: string) => {
    handleOpenChange(false);
    // A post opens in a dialog over the page one was on, which keeps its scroll (company-hub-post-dialog).
    router.push(href, navigationOptions(href));
  };

  const run = (action: SearchActionId) => {
    if (action === "myTimeOff") return go(`/organization/people/${userId}/time-off`);
    handleOpenChange(false);
    setRunning(action);
  };

  const handleTermChange = (value: string) => {
    setTerm(value);
    // A new term is a new question; what was widened for the last one is not widened for this one.
    setExpanded([]);
    setPagesExpanded(false);
  };

  const searching = debounced.trim().length >= MIN_SEARCH_LENGTH;
  const visiblePages = searching && !pagesExpanded ? pages.slice(0, QUICK_SEARCH_LIMIT) : pages;
  const hasServerHits = search.groups.some((group) => group.items.length > 0);

  const renderGroup = (group: SearchGroup) => {
    if (group.items.length === 0) return null;
    const canShowMore = !expanded.includes(group.kind) && group.items.length < group.total;

    return (
      <CommandGroup key={group.kind} heading={t(SEARCH_KIND_LABELS[group.kind])}>
        {group.items.map((item) => {
          const href = searchItemHref(group.kind, item, { skillsFieldId, userId });
          // A hit with nowhere to open is left out rather than listed greyed out.
          if (!href) return null;
          return (
            <CommandItem
              key={`${group.kind}:${item.id}`}
              value={`${group.kind}:${item.id}`}
              onSelect={() => go(href)}
            >
              {group.kind === "PEOPLE" ? (
                <PersonHit item={item}/>
              ) : group.kind === "SKILL" ? (
                <EntityHit item={{ ...item, subtitle: item.count == null ? null : t("skillPeople", { count: item.count }) }}/>
              ) : (
                <EntityHit item={item}/>
              )}
            </CommandItem>
          );
        })}

        {canShowMore ? (
          <CommandItem
            value={`more:${group.kind}`}
            onSelect={() => setExpanded((current) => [...current, group.kind])}
            className="text-tertiary"
          >
            <Icon icon={ArrowDown01Icon} aria-hidden />
            <span>{tCommon("actions.showMore")}</span>
            <span className="ml-auto text-hint">
              {group.truncated ? `${group.total}+` : group.total}
            </span>
          </CommandItem>
        ) : null}

        {search.isExpanding(group.kind) ? (
          <div className="flex justify-center px-2 py-1.5"><NodRing size="sm" /></div>
        ) : null}
      </CommandGroup>
    );
  };

  const renderPages = (heading: string) =>
    visiblePages.length > 0 ? (
      <CommandGroup heading={heading}>
        {visiblePages.map((page) => (
          <CommandItem key={page.href} value={`page:${page.href}`} onSelect={() => go(page.href)}>
            <Icon icon={page.icon ?? FileTextIcon} aria-hidden />
            <span className="truncate">{page.label}</span>
            {page.section ? (
              <span className="ml-auto truncate text-hint text-tertiary">{page.section}</span>
            ) : null}
          </CommandItem>
        ))}
        {searching && !pagesExpanded && pages.length > visiblePages.length ? (
          <CommandItem value="more:pages" onSelect={() => setPagesExpanded(true)} className="text-tertiary">
            <Icon icon={ArrowDown01Icon} aria-hidden />
            <span>{tCommon("actions.showMore")}</span>
            <span className="ml-auto text-hint">{pages.length}</span>
          </CommandItem>
        ) : null}
      </CommandGroup>
    ) : null;

  // First when the term names something the reader may do; Enter runs it.
  const renderActions = () =>
    actions.length > 0 ? (
      <CommandGroup heading={t("do.heading")}>
        {actions.map((action) => (
          <CommandItem key={action.id} value={`do:${action.id}`} onSelect={() => run(action.id)}>
            <Icon icon={action.icon} aria-hidden className="text-secondary" />
            <span className="truncate">{action.label}</span>
            <span className="ml-auto truncate text-hint text-tertiary">{action.hint}</span>
          </CommandItem>
        ))}
      </CommandGroup>
    ) : null;

  const renderResults = () => {
    if (!searching) {
      return (
        <>
          {renderActions()}
          {renderPages(t("pages.goTo"))}
        </>
      );
    }
    if (search.error) {
      return <ErrorState error={search.error} compact onRetry={() => void search.refetch()}/>;
    }
    if (search.isLoading) {
      return (
        <>
          {renderActions()}
          <div role="status" className="px-4 py-6 text-center text-body text-tertiary">{t("dialog.searching")}</div>
        </>
      );
    }
    if (!hasServerHits && visiblePages.length === 0 && actions.length === 0) {
      return <NoResults variant="panel" title={t("dialog.nothingFound", { query: debounced.trim() })} hint=""/>;
    }
    return (
      <>
        {renderActions()}
        {search.groups.map(renderGroup)}
        {renderPages(t("pages.heading"))}
      </>
    );
  };

  return (
    <>
    {running ? <SearchActionWindow action={running} onClose={() => setRunning(null)} /> : null}
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {/* Near the top, not centred: it grows downwards as results come. */}
      <DialogContent hideClose className="top-[12vh] translate-y-0 overflow-hidden p-0 sm:max-w-[560px]">
        <DialogTitle className="sr-only">{t("dialog.title")}</DialogTitle>
        <DialogDescription className="sr-only">
          {t("dialog.description")}
        </DialogDescription>
        <Command
          shouldFilter={false}
          loop
          className="[&_[cmdk-group-heading]]:text-tertiary **:data-[slot=command-input-wrapper]:h-12 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group]]:px-2 [&_[cmdk-input]]:h-12 [&_[cmdk-item]]:px-2 [&_[cmdk-item]]:py-2"
        >
          <CommandInput value={term} onValueChange={handleTermChange} placeholder={t("dialog.title")} inputMode="search"/>
          <CommandList className="max-h-[min(420px,60vh)]">
            {renderResults()}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
    </>
  );
};

const PersonHit: React.FC<{ item: SearchItem }> = ({ item }) => (
  <>
    <Avatar className="size-7 shrink-0">
      <AvatarImage src={item.avatarUrl ?? undefined} alt=""/>
      <AvatarFallback name={item.title}>{initialsOf(item.title)}</AvatarFallback>
    </Avatar>
    <span className="flex min-w-0 flex-col">
      <span className="truncate">{item.title}</span>
      {item.subtitle ? <span className="truncate text-hint text-tertiary">{item.subtitle}</span> : null}
    </span>
    {/* An active colleague needs no chip — every hit would carry one. Leavers and starters do. */}
    <span className="ml-auto flex shrink-0 gap-1">
      {item.status && !isActiveStatus(item.status) ? <UserStatusBadge status={item.status}/> : null}
      <AccountStatusBadge accountStatus={item.accountStatus}/>
    </span>
  </>
);

const EntityHit: React.FC<{ item: SearchItem }> = ({ item }) => (
  <span className="flex min-w-0 flex-1 items-baseline gap-2">
    <span className="truncate">{item.title}</span>
    {item.subtitle ? <span className="ml-auto truncate text-hint text-tertiary">{item.subtitle}</span> : null}
  </span>
);
