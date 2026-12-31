"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/desact/badge";
import { Button } from "@/components/desact/button";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { usePeopleSearchInfinite } from "@/components/modules/organization/hooks/usePeopleSearch";
import { useDebouncedValue } from "@/components/hooks/useDebouncedValue";
import { PersonFace } from "@/components/ui/PersonLine";
import { PersonName } from "@/components/ui/PersonName";
import { SettingsCell, SettingsList, SettingsRow } from "@/components/ui/SettingsSheet";
import type { Role } from "@/models/role/Role";
import type { UsersSearchItemDTO } from "@/models/user/fields";
import { displayName } from "@/models/user/personName";
import { PersonRolesDialog } from "../page/PersonRolesDialog";
import { rolesInOrder } from "../utils/roleOrder";

/** Everyone with their roles; a press opens the person's roles to change. */
export const PeopleRoles: React.FC<{ roles: Role[] }> = ({ roles }) => {
  const t = useTranslations("roles.people");
  const [query, setQuery] = React.useState("");
  const settled = useDebouncedValue(query.trim(), 250);
  const word = settled.length >= 2 ? settled : null;
  const people = usePeopleSearchInfinite({
    limit: 50, q: word, sortField: "first_name", sortDir: "asc", selectedFields: null, filters: null,
  });
  const [open, setOpen] = React.useState<UsersSearchItemDTO | null>(null);
  const ordered = rolesInOrder(roles, true);

  if (people.error) return <ErrorState error={people.error} onRetry={() => void people.refetch()} />;
  const nobody = Boolean(people.data) && people.items.length === 0;
  return (
    <>
      <SettingsList
        find={t("find")}
        query={query}
        onQuery={setQuery}
        columns={[{ label: t("person"), width: "minmax(0,1.2fr)" }, { label: t("roles"), width: "minmax(0,1fr)" }]}
        loading={people.isLoading}
        nothingFound={nobody && word !== null}
        empty={nobody && word === null && <EmptyState compact scene="team-and-org" title={t("nobodyHere")} description={t("nobodyHereText")} />}
        after={people.hasNextPage && (
          <div className="flex justify-center border-t border-divider py-3">
            <Button type="button" variant="secondary" size="sm" loading={people.isFetchingNextPage} onClick={() => void people.fetchNextPage()}>{t("more")}</Button>
          </div>
        )}
      >
        {people.items.map((person) => {
          // With their roles withheld the dialog would start from "none" and save that.
          const mayGive = person.mayManage === true && person.roles != null;
          const held = new Set((person.roles ?? []).map((role) => role.id));
          return (
            <SettingsRow key={person.id} opens={mayGive}>
              <SettingsCell><Person person={person} /></SettingsCell>
              <SettingsCell quiet>
                {mayGive && (
                  <button
                    type="button"
                    aria-label={t("change", { name: displayName(person) || person.email || "" })}
                    onClick={() => setOpen(person)}
                    className="absolute inset-0 outline-none focus-visible:shadow-focus"
                  />
                )}
                {person.roles == null ? t("withheld") : (
                  <span className="flex flex-wrap gap-1.5 py-2">
                    {ordered.filter((role) => role.isDefault || held.has(role.id)).map((role) => <Badge key={role.id} variant="neutral">{role.name}</Badge>)}
                  </span>
                )}
              </SettingsCell>
            </SettingsRow>
          );
        })}
      </SettingsList>
      {open && <PersonRolesDialog person={open} onClose={() => setOpen(null)} />}
    </>
  );
};

const Person: React.FC<{ person: UsersSearchItemDTO }> = ({ person }) => (
  <span className="flex min-w-0 items-center gap-3 py-3">
    <PersonFace person={person} className="size-7" />
    <span className="flex min-w-0 flex-col">
      <PersonName id={person.id} name={displayName(person) || person.email} className="relative z-1 w-fit max-w-full truncate text-record font-medium text-primary" />
      {person.jobName && <span className="truncate text-label font-normal text-secondary">{person.jobName}</span>}
    </span>
  </span>
);
