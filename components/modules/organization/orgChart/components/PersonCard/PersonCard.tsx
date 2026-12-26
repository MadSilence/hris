"use client";

import { PersonName } from "@/components/ui/PersonName";
import { TruncatedText } from "@/components/ui/DataTable";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  Building03Icon,
  Calendar03Icon,
  DragDropVerticalIcon,
  HierarchySquare02Icon,
  LinkSquare02Icon,
  Location01Icon,
  Search01Icon,
  Tick02Icon,
  UserGroupIcon,
  UserIcon,
} from "@hugeicons/core-free-icons";

import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { ScrollFade } from "@/components/ui/ScrollFade";
import { UserStatusBadge } from "@/components/ui/StatusBadge";
import { useShortDates } from "@/lib/date";
import { cn } from "@/lib/cn";
import type { OrgChartUser } from "@/models/orgChart/OrgChartUser";
import { isActiveStatus } from "@/models/user/status";
import { displayName, givenName } from "@/models/user/personName";

import {
  CloseButton,
  DetailRow,
  FoldPill,
  PersonFace,
  YouTag,
  cardFrame,
  type CardLook,
} from "@/components/modules/organization/orgChart/components/CardParts";

export const personName = (u: OrgChartUser) => displayName(u) || u.email || "";

/** Every team the person is in, as one line; a team that only repeats the department is left out. */
export const teamsOf = (u: OrgChartUser): string | null => {
  const names = (u.teams ?? []).map((t) => t.name).filter((name) => name && name !== u.department?.name);
  return names.length ? names.join(", ") : null;
};

export type PickedPerson = {
  mode: "default" | "change";
  manager: OrgChartUser | null;
  reportsCount: number;
  /** Who may be picked as the manager: everyone on the chart but the person and their branch, A–Z. */
  candidates: OrgChartUser[];
  onClose: () => void;
  onStartChange: () => void;
  onCancelChange: () => void;
  onChoose: (managerId: string) => void;
};

type Props = {
  user: OrgChartUser;
  isYou: boolean;
  look: CardLook;
  /** Edit mode: a grip on every card the reader may move. */
  grip: boolean;
  fold?: { count: number; folded: boolean; onToggle: () => void };
  onPick?: () => void;
  picked?: PickedPerson;
};

export function PersonCard({ user, isYou, look, grip, fold, onPick, picked }: Props) {
  if (picked && look === "picked") return <PickedPersonCard user={user} isYou={isYou} picked={picked} fold={fold} />;
  return <PersonCardFace user={user} isYou={isYou} look={look} grip={grip} fold={fold} onPick={onPick} />;
}

function PersonCardFace({ user, isYou, look, grip, fold, onPick }: Omit<Props, "picked">) {
  const t = useTranslations("organization");
  const name = personName(user);
  const team = teamsOf(user);
  const showStatus = Boolean(user.status) && !isActiveStatus(user.status);
  const corner = isYou || showStatus;

  return (
    <div
      role="button"
      tabIndex={look === "ghost" ? -1 : 0}
      aria-label={name}
      onClick={onPick}
      onKeyDown={(e) => {
        // A key pressed on the fold pill inside belongs to the pill.
        if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ") && onPick) {
          e.preventDefault();
          onPick();
        }
      }}
      className={cn(cardFrame(look, Boolean(onPick)), "cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-accent-ring")}
    >
      {look === "ghost" ? null : (
        <>
          <span className="flex min-w-0 items-center gap-2.5 pr-11">
            <PersonFace name={name} avatarUrl={user.avatarUrl} className="size-8" />
            <span className="line-clamp-2 min-w-0 text-card-title text-primary">{name}</span>
          </span>
          {/* Said, not left blank: the card keeps its size either way, and a blank reads as a fault. */}
          {user.jobName ? (
            <span className="truncate text-label font-normal text-secondary">{user.jobName}</span>
          ) : (
            <span className="truncate text-label font-normal text-tertiary">{t("orgChart.node.noJobTitle")}</span>
          )}
          <span className="flex min-w-0 gap-2.5 text-hint text-tertiary">
            {/* The teams are cut first: a list of them would otherwise squeeze a short department to its first letter. */}
            {user.department ? (
              <span className={cn("inline-flex min-w-0 items-center gap-1", team && "max-w-1/2 shrink-0")}>
                <Icon icon={Building03Icon} size="sm" className="size-3.25 flex-none" />
                <span className="truncate">{user.department.name}</span>
              </span>
            ) : null}
            {team ? (
              <span className="inline-flex min-w-0 flex-1 items-center gap-1">
                <Icon icon={UserGroupIcon} size="sm" className="size-3.25 flex-none" />
                <span className="truncate">{team}</span>
              </span>
            ) : null}
          </span>
          {corner ? (
            <span className="absolute top-3 right-3 flex items-center">
              {isYou ? <YouTag /> : <UserStatusBadge status={user.status} size="sm" />}
            </span>
          ) : null}
          {grip ? (
            <span
              aria-hidden
              className={cn("absolute right-3 flex text-tertiary", corner ? "top-10" : "top-4")}
              title={t("orgChart.node.drag", { name })}
            >
              <Icon icon={DragDropVerticalIcon} size="sm" />
            </span>
          ) : null}
          {fold && look !== "dragging" ? <FoldPill {...fold} /> : null}
        </>
      )}
    </div>
  );
}

function PickedPersonCard({
  user,
  isYou,
  picked,
  fold,
}: {
  user: OrgChartUser;
  isYou: boolean;
  picked: PickedPerson;
  fold?: Props["fold"];
}) {
  const t = useTranslations("organization");
  const dates = useShortDates();
  const name = personName(user);
  const team = teamsOf(user);

  return (
    <div data-canvas-card className={cn(cardFrame("picked", false), "cursor-default")}>
      <CloseButton onClick={picked.onClose} />
      {isYou ? <YouTag className="absolute top-4.5 right-12" /> : null}
      <span className={cn("flex min-w-0 items-center gap-2.5", isYou ? "pr-24" : "pr-10")}>
        <PersonFace name={name} avatarUrl={user.avatarUrl} className="size-10" />
        <PersonName id={user.id} name={name} className="truncate text-card-title text-primary" />
      </span>
      {user.jobName ? <span className="truncate text-label font-normal text-secondary">{user.jobName}</span> : null}

      {picked.mode === "change" ? (
        <ChangeManager user={user} picked={picked} />
      ) : (
        <>
          <div className="flex flex-col gap-0.5 border-t border-divider pt-2.5">
            {user.department ? (
              <DetailRow icon={Building03Icon} label={t("orgChart.card.department")}>
                <span className="truncate">{user.department.name}</span>
              </DetailRow>
            ) : null}
            {team ? (
              <DetailRow icon={UserGroupIcon} label={t("orgChart.card.team")}>
                <span className="min-w-0 whitespace-normal">{team}</span>
              </DetailRow>
            ) : null}
            <DetailRow icon={UserIcon} label={t("orgChart.card.manager")}>
              {/* "Change" follows the name; the name gives way only when the row has no room for both. */}
              {picked.manager ? (
                <>
                  <PersonFace name={personName(picked.manager)} avatarUrl={picked.manager.avatarUrl} className="size-5 flex-none" />
                  <TruncatedText text={personName(picked.manager)} />
                </>
              ) : user.managerHidden ? null : (
                <span className="min-w-0 truncate text-tertiary">{t("orgChart.card.noManager")}</span>
              )}
              {user.canChangeManager ? (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  data-canvas-control
                  className="h-7 flex-none px-2.5"
                  onClick={picked.onStartChange}
                >
                  {t("orgChart.card.change")}
                </Button>
              ) : null}
            </DetailRow>
            <DetailRow icon={HierarchySquare02Icon} label={t("orgChart.card.reports")}>
              <span className={cn("truncate", picked.reportsCount === 0 && "text-tertiary")}>
                {t("orgChart.card.reportsCount", { count: picked.reportsCount })}
              </span>
            </DetailRow>
            {user.office ? (
              <DetailRow icon={Location01Icon} label={t("orgChart.card.location")}>
                <span className="truncate">{user.office.name}</span>
              </DetailRow>
            ) : null}
            {user.startDate ? (
              <DetailRow icon={Calendar03Icon} label={t("orgChart.card.startDate")}>
                <span className="truncate">{dates.date(user.startDate)}</span>
              </DetailRow>
            ) : null}
          </div>
          <div className="flex justify-end">
            <Button asChild variant="secondary" size="sm">
              <Link href={`/organization/people/${user.id}/personal`} className="no-underline">
                <Icon icon={LinkSquare02Icon} size="sm" />
                {t("orgChart.card.openProfile")}
              </Link>
            </Button>
          </div>
        </>
      )}
      {fold ? <FoldPill {...fold} /> : null}
    </div>
  );
}

/** "Who does Lena report to?" — the search is the field; picking a row is the answer. */
function ChangeManager({ user, picked }: { user: OrgChartUser; picked: PickedPerson }) {
  const t = useTranslations("organization");
  const [query, setQuery] = useState("");
  /** The marked row; -1 until something is typed or an arrow is pressed. */
  const [active, setActive] = useState(-1);
  const field = useRef<HTMLInputElement>(null);
  const listId = useId();

  useEffect(() => field.current?.focus({ preventScroll: true }), []);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return picked.candidates;
    return picked.candidates.filter((c) => personName(c).toLowerCase().includes(q));
  }, [picked.candidates, query]);

  const highlighted = Math.min(active, matches.length - 1);
  const currentId = user.managerId;

  const choose = (id: string) => {
    if (id === currentId) picked.onCancelChange();
    else picked.onChoose(id);
  };

  return (
    <>
      <div className="flex flex-col border-t border-divider pt-4">
        <label htmlFor={`manager-search-${user.id}`} className="mb-1.5 text-label text-secondary">
          {t("orgChart.change.label", { name: givenName(user) || personName(user) })}
        </label>
        <div className="flex h-10 items-center gap-2 rounded-popover border border-accent bg-card px-3 shadow-focus">
          <Icon icon={Search01Icon} size="sm" className="flex-none text-tertiary" />
          <input
            ref={field}
            id={`manager-search-${user.id}`}
            value={query}
            placeholder={t("orgChart.change.placeholder")}
            autoComplete="off"
            role="combobox"
            aria-expanded
            aria-controls={listId}
            aria-activedescendant={matches[highlighted] ? `${listId}${matches[highlighted].id}` : undefined}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(e.target.value.trim() ? 0 : -1);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                e.stopPropagation();
                picked.onCancelChange();
              } else if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((i) => Math.min(i + 1, matches.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((i) => (i < 0 ? i : Math.max(i - 1, 0)));
              } else if (e.key === "Enter") {
                e.preventDefault();
                // With nobody marked Enter chooses nobody.
                const marked = matches[highlighted];
                if (marked) choose(marked.id);
              }
            }}
            className="min-w-0 flex-1 bg-transparent text-body text-primary outline-none placeholder:text-tertiary"
          />
        </div>
        <div className="mt-2 rounded-popover border border-divider p-1">
          <ScrollFade data-canvas-scroll className="h-60" id={listId} role="listbox" aria-label={t("orgChart.change.placeholder")}>
            {matches.length === 0 ? (
              <p className="px-2 py-2.5 text-body text-tertiary">{t("orgChart.change.nobody")}</p>
            ) : (
              matches.map((c, i) => {
                const current = c.id === currentId;
                return (
                  <button
                    key={c.id}
                    id={`${listId}${c.id}`}
                    ref={i === highlighted ? (row) => row?.scrollIntoView?.({ block: "nearest" }) : undefined}
                    type="button"
                    role="option"
                    aria-selected={current}
                    data-canvas-control
                    onClick={() => choose(c.id)}
                    onMouseEnter={() => query.trim() && setActive(i)}
                    className={cn(
                      "flex h-10 w-full items-center gap-2.5 rounded-control px-2 text-left text-body text-primary",
                      current || i === highlighted ? "bg-accent-subtle" : "hover:bg-subtle",
                    )}
                  >
                    <PersonFace name={personName(c)} avatarUrl={c.avatarUrl} className="size-6" />
                    <span className="min-w-0 flex-1 truncate">{personName(c)}</span>
                    {current ? (
                      <Icon icon={Tick02Icon} size="sm" className="flex-none text-accent-text" />
                    ) : (
                      <span className="max-w-30 flex-none truncate text-label font-normal text-tertiary">{c.jobName}</span>
                    )}
                  </button>
                );
              })
            )}
          </ScrollFade>
        </div>
      </div>
      <div className="flex justify-end">
        <Button type="button" variant="secondary" size="sm" data-canvas-control onClick={picked.onCancelChange}>
          {t("orgChart.change.cancel")}
        </Button>
      </div>
    </>
  );
}
