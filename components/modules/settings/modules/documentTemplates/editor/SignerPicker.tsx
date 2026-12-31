"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Search01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { useSegmentResolve } from "@/components/audience/hooks/useSegmentResolve";
import { Icon } from "@/components/desact/icon";
import { NodRing } from "@/components/desact/nod";
import { useDebouncedValue } from "@/components/hooks/useDebouncedValue";
import { ListError } from "@/components/ui/PeoplePicker";
import { cn } from "@/lib/cn";
import { emptySegment } from "@/models/segment/Segment";
import { displayName } from "@/models/user/personName";
import type { SignerKind, TemplateSigner } from "@/models/documentTemplates";
import { useSignerWho } from "../hooks";

export type SignerChoice = { kind: SignerKind; userId: string | null; name: string };

const JOB = ["job"];
const ROLES: SignerKind[] = ["PERSON", "MANAGER"];

/** Who signs: a role, somebody of the company by name, or somebody outside it. Whoever signs already is not offered. */
export const SignerPicker: React.FC<{
  signers: TemplateSigner[];
  current?: TemplateSigner;
  onPick: (choice: SignerChoice) => void;
}> = ({ signers, current, onPick }) => {
  const t = useTranslations("documentTemplates.signature");
  const who = useSignerWho();
  const [query, setQuery] = React.useState("");
  const debounced = useDebouncedValue(query, 250);
  const people = useSegmentResolve(emptySegment(), true, debounced, JOB);
  const [active, setActive] = React.useState(-1);

  const others = signers.filter((s) => s.key !== current?.key);
  const q = query.trim().toLocaleLowerCase();
  const role = (kind: SignerKind): SignerChoice => ({ kind, userId: null, name: who({ kind, userId: null }, {}) });
  const roles = ROLES.filter((kind) => !others.some((s) => s.kind === kind)).map(role);
  const matches = (c: SignerChoice) => !q || c.name.toLocaleLowerCase().includes(q);
  const shownRoles = roles.filter(matches);
  const shownPeople: (SignerChoice & { job?: string })[] = people.items
    .filter((u) => !others.some((s) => s.kind === "USER" && s.userId === u.id))
    .map((u) => ({ kind: "USER", userId: u.id, name: displayName(u) || u.email || "", job: (u.extras?.job as { name?: string } | undefined)?.name }));
  const guest = [role("GUEST")].filter(matches);
  const all = [...shownRoles, ...shownPeople, ...guest];
  const failed = people.isError && people.items.length === 0;
  const nobody = all.length === 0 && !failed && !people.isFetching && query === debounced;

  const row = (choice: SignerChoice & { job?: string }) => {
    const index = all.indexOf(choice);
    const on = current?.kind === choice.kind && (choice.kind !== "USER" || current.userId === choice.userId);
    return (
      <button
        key={choice.userId ?? choice.kind}
        type="button"
        role="option"
        aria-selected={on}
        tabIndex={-1}
        onMouseMove={() => setActive(index)}
        onClick={() => onPick(choice)}
        className={cn(
          "flex h-8 w-full items-center gap-2 rounded-control px-2.5 text-left text-body outline-none",
          on ? "bg-accent-subtle text-accent-text" : "text-primary",
          index === active && !on && "bg-subtle",
        )}
      >
        <span className="min-w-0 truncate">{choice.name}</span>
        {choice.job && <span className="min-w-0 flex-1 truncate text-label font-normal text-tertiary">{choice.job}</span>}
        {on && <Icon icon={Tick02Icon} size="sm" className="ml-auto" />}
      </button>
    );
  };
  const heading = "flex h-6 items-center px-2.5 text-hint font-medium text-tertiary";

  return (
    <div className="flex flex-col gap-2">
      <div className="flex h-9 items-center gap-2 rounded-control border border-accent bg-card px-3 shadow-focus">
        <Icon icon={Search01Icon} size="sm" className="shrink-0 text-tertiary" />
        <input
          autoFocus
          value={query}
          onChange={(event) => {
            setQuery(event.currentTarget.value);
            setActive(-1);
          }}
          onKeyDown={(event) => {
            const step = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
            if (step !== 0 && all.length > 0) {
              event.preventDefault();
              setActive((i) => (i + step + all.length) % all.length);
            }
            const choice = all[active] ?? (q ? all[0] : undefined);
            if (event.key === "Enter" && choice) {
              event.preventDefault();
              onPick(choice);
            }
          }}
          aria-label={t("who")}
          placeholder={t("search")}
          className="min-w-0 flex-1 bg-transparent text-body text-primary outline-none placeholder:text-tertiary"
        />
      </div>
      <div role="listbox" aria-label={t("who")} className="-mx-2 max-h-[322px] overflow-y-auto">
        {shownRoles.length > 0 && <div className={heading}>{t("byRole")}</div>}
        {shownRoles.map(row)}
        {shownRoles.length > 0 && shownPeople.length > 0 && <hr className="mx-2 my-1 border-divider" />}
        {shownPeople.length > 0 && <div className={heading}>{t("samePerson")}</div>}
        {shownPeople.map(row)}
        {people.isLoading && (
          <div className="flex justify-center py-3">
            <NodRing size="sm" />
          </div>
        )}
        {failed && <ListError onRetry={() => void people.refetch()} />}
        {people.hasNextPage && (
          <button type="button" onClick={() => void people.fetchNextPage()} className="h-8 w-full rounded-control px-2.5 text-left text-label text-accent-text hover:bg-subtle">
            {t("more")}
          </button>
        )}
        {guest.length > 0 && all.length > 1 && <hr className="mx-2 my-1 border-divider" />}
        {guest.map(row)}
        {nobody && <p className="px-2.5 py-2 text-body text-secondary">{t("noOne", { query: query.trim() })}</p>}
      </div>
    </div>
  );
};
