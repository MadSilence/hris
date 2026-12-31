"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { ArrowDown01Icon, InformationCircleIcon, Search01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import { Icon } from "@/components/desact/icon";
import { fieldClasses } from "@/components/desact/input";
import { Skeleton } from "@/components/desact/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/desact/dropdown-menu";
import { ListError } from "@/components/ui/PeoplePicker";
import { ScrollFade } from "@/components/ui/ScrollFade";
import { cn } from "@/lib/cn";
import { initialsOf } from "@/models/user/personName";

export type ShareGranteeKind = "PERSON" | "TEAM" | "DEPARTMENT" | "ROLE";
export type ShareRole = "VIEW" | "EDIT";

/** A row of the list. `role` OWNER has no menu. */
export type ShareGrantee = {
  key: string;
  kind: ShareGranteeKind;
  name: string;
  /** The grey line: the job title, "6 people"; the kind's own word when absent. */
  subtitle?: string | null;
  avatarUrl?: string | null;
  role: ShareRole | "OWNER";
  /** The reader's own row: "You". */
  you?: boolean;
  /** A quiet line under the row, lined up with the name: what this grantee will not see. */
  note?: string | null;
};

/** Something the field found. */
export type ShareCandidate = {
  kind: ShareGranteeKind;
  id: string;
  name: string;
  subtitle?: string | null;
  avatarUrl?: string | null;
};

/** The product search's threshold: one letter matches half the company. */
const MIN_QUERY = 2;
/** Loading shows skeleton rows only when it is slow — a quick answer never flickers. */
const SKELETON_AFTER_MS = 2000;

const GranteeAvatar: React.FC<{ name: string; avatarUrl?: string | null }> = ({ name, avatarUrl }) => (
  <Avatar className="size-8">
    {avatarUrl ? <AvatarImage src={avatarUrl} alt="" /> : null}
    <AvatarFallback name={name}>{initialsOf(name)}</AvatarFallback>
  </Avatar>
);

/** The field is its own search: picking adds the row at once, as "Can view". */
export const ShareGranteeField: React.FC<{
  /** Separates one caller's cached answers from another's. */
  searchKey: string;
  search: (query: string) => Promise<ShareCandidate[]>;
  /** Already in the list: not offered again. */
  taken: (candidate: ShareCandidate) => boolean;
  onPick: (candidate: ShareCandidate) => void;
  disabled?: boolean;
}> = ({ searchKey, search, taken, onPick, disabled }) => {
  const t = useTranslations("share");
  const [query, setQuery] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const [active, setActive] = React.useState(0);
  const q = query.trim();
  const enabled = q.length >= MIN_QUERY;
  const listId = React.useId();

  const found = useQuery({
    queryKey: ["SHARE_CANDIDATES", searchKey, q],
    queryFn: () => search(q),
    enabled,
    staleTime: 30_000,
  });
  const candidates = (found.data ?? []).filter((c) => !taken(c));
  const showList = open && enabled && !found.isLoading;

  const pick = (candidate: ShareCandidate) => {
    onPick(candidate);
    setQuery("");
    setActive(0);
  };

  return (
    <div className="relative">
      <label className={cn(fieldClasses, "flex h-9 items-center gap-2 px-3 focus-within:border-accent focus-within:shadow-focus")}>
        <Icon icon={Search01Icon} size="sm" className="shrink-0 text-tertiary" />
        <input
          type="text"
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          autoComplete="off"
          disabled={disabled}
          value={query}
          placeholder={t("field")}
          aria-label={t("field")}
          className="min-w-0 flex-1 bg-transparent text-body text-primary outline-none placeholder:text-tertiary"
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={(e) => {
            if (!showList) return;
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((i) => Math.min(i + 1, candidates.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((i) => Math.max(i - 1, 0));
            } else if (e.key === "Enter" && candidates[active]) {
              e.preventDefault();
              pick(candidates[active]);
            } else if (e.key === "Escape" && query) {
              // The dialog's own Escape would close Share; the first one only clears the search.
              e.stopPropagation();
              setQuery("");
            }
          }}
        />
      </label>
      {showList ? (
        <ul
          id={listId}
          role="listbox"
          className="absolute top-full right-0 left-0 z-10 mt-1 max-h-72 overflow-y-auto rounded-popover border border-divider bg-overlay p-1 shadow-popover"
        >
          {found.isError && !found.data ? (
            // Kept from the press, or the field's blur closes the list before Retry is clicked.
            <li onMouseDown={(e) => e.preventDefault()}>
              <ListError onRetry={() => void found.refetch()} />
            </li>
          ) : candidates.length === 0 ? (
            <li className="px-2.5 py-1.5 text-body text-tertiary">{t("noOne")}</li>
          ) : (
            candidates.map((candidate, i) => (
              <li
                key={`${candidate.kind}:${candidate.id}`}
                role="option"
                aria-selected={i === active}
                // A press, not a click: the field's blur would close the list before a click lands.
                onMouseDown={(e) => {
                  e.preventDefault();
                  pick(candidate);
                }}
                onMouseEnter={() => setActive(i)}
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-control px-2.5 py-1.5",
                  i === active && "bg-subtle",
                )}
              >
                <GranteeAvatar name={candidate.name} avatarUrl={candidate.avatarUrl} />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-body font-medium text-primary">{candidate.name}</span>
                  <span className="truncate text-hint text-tertiary">
                    {candidate.subtitle || t(`kinds.${candidate.kind}`)}
                  </span>
                </span>
              </li>
            ))
          )}
        </ul>
      ) : null}
    </div>
  );
};

/** Who it is shared with: rows of 52, the role a quiet menu on the right; scrolls inside after about five. */
export const ShareGranteeList: React.FC<{
  grantees: ShareGrantee[];
  loading?: boolean;
  onRoleChange: (grantee: ShareGrantee, role: ShareRole) => void;
  onRemove: (grantee: ShareGrantee) => void;
}> = ({ grantees, loading, onRoleChange, onRemove }) => {
  const slow = useSlow(Boolean(loading));
  if (loading) {
    return slow ? (
      <div className="mt-2 flex flex-col" aria-hidden>
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex h-13 items-center gap-3">
            <Skeleton className="size-8 rounded-pill" />
            <Skeleton className="h-4 flex-1" />
          </div>
        ))}
      </div>
    ) : null;
  }
  return (
    <ScrollFade className="mt-2 max-h-[260px]">
      <ul className="flex flex-col">
        {grantees.map((grantee) => (
          <ShareGranteeRow key={grantee.key} grantee={grantee} onRoleChange={onRoleChange} onRemove={onRemove} />
        ))}
      </ul>
    </ScrollFade>
  );
};

const ShareGranteeRow: React.FC<{
  grantee: ShareGrantee;
  onRoleChange: (grantee: ShareGrantee, role: ShareRole) => void;
  onRemove: (grantee: ShareGrantee) => void;
}> = ({ grantee, onRoleChange, onRemove }) => {
  const t = useTranslations("share");
  const line = grantee.you ? t("you") : grantee.subtitle || t(`kinds.${grantee.kind}`);
  return (
    <li className="flex flex-col">
      <span className="flex h-13 items-center gap-3">
        <GranteeAvatar name={grantee.name} avatarUrl={grantee.avatarUrl} />
        <span className="flex min-w-0 flex-1 flex-col">
          <b className="truncate text-body font-medium text-primary">{grantee.name}</b>
          <span className="truncate text-hint text-tertiary">{line}</span>
        </span>
        {grantee.role === "OWNER" ? (
          <span className="shrink-0 text-label font-normal text-secondary">{t("owner")}</span>
        ) : (
          <ShareRoleMenu grantee={grantee} role={grantee.role} onRoleChange={onRoleChange} onRemove={onRemove} />
        )}
      </span>
      {grantee.note ? (
        <p data-slot="share-grantee-note" className="mb-2 ml-11 flex items-start gap-2 rounded-popover bg-mist px-3 py-2.5 text-label font-normal text-secondary">
          <Icon icon={InformationCircleIcon} size="sm" className="mt-px shrink-0 text-secondary" />
          {grantee.note}
        </p>
      ) : null}
    </li>
  );
};

const ROLES: ShareRole[] = ["VIEW", "EDIT"];

/** Can view · Can edit — the picked one in the accent with a tick — then Remove in red under a line. */
const ShareRoleMenu: React.FC<{
  grantee: ShareGrantee;
  role: ShareRole;
  onRoleChange: (grantee: ShareGrantee, role: ShareRole) => void;
  onRemove: (grantee: ShareGrantee) => void;
}> = ({ grantee, role, onRoleChange, onRemove }) => {
  const t = useTranslations("share");
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t("roleMenu", { name: grantee.name })}
        className="flex shrink-0 items-center gap-1 rounded-control px-1.5 py-0.5 text-label font-normal text-secondary hover:bg-subtle hover:text-primary data-[state=open]:text-primary"
      >
        {t(`roles.${role}`)}
        <Icon icon={ArrowDown01Icon} size="sm" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        {ROLES.map((option) => (
          <DropdownMenuItem
            key={option}
            onSelect={() => option !== role && onRoleChange(grantee, option)}
            className={cn(option === role && "font-medium text-accent-text")}
          >
            <span className="flex-1">{t(`roles.${option}`)}</span>
            {option === role ? <Icon icon={Tick02Icon} size="sm" className="text-accent-text" /> : null}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={() => onRemove(grantee)}>
          {t("remove")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

const useSlow = (waiting: boolean) => {
  const [slow, setSlow] = React.useState(false);
  React.useEffect(() => {
    if (!waiting) {
      setSlow(false);
      return;
    }
    const timer = window.setTimeout(() => setSlow(true), SKELETON_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, [waiting]);
  return slow;
};
