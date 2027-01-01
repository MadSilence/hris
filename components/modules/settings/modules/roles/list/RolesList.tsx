"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useCanAccess, useInvalidateAccessQuery } from "@/components/auth/useAccess";
import { ARCHIVED_END_WIDTH, ArchivedRow, useArchivedColumns } from "@/components/modules/settings/shared/ArchivedItems";
import { ArchivedToggle } from "@/components/ui/ArchivedToggle";
import { useUnarchiveWithUndo } from "@/components/modules/archive";
import { useArchivedView } from "@/components/utils/useViewInAddress";
import { PersonFace } from "@/components/ui/PersonLine";
import { SettingsCell, SettingsList, SettingsRow } from "@/components/ui/SettingsSheet";
import { cn } from "@/lib/cn";
import type { Role } from "@/models/role/Role";
import { RoleKindBadge } from "./RoleKindBadge";
import { useRoleFaces } from "../hooks/useRoleFaces";
import { useInvalidateRolesQuery } from "@/components/hooks/useRoles";
import { roleHref } from "../page/RolePageContainer";
import { useRoleRights } from "../page/useRoleRights";
import { rolesInOrder } from "../utils/roleOrder";
import { useRoleAbout } from "../utils/useRoleAbout";

/** Every role: what it is for and who has it. */
export const RolesList: React.FC<{ roles: Role[] }> = ({ roles }) => {
  const t = useTranslations("roles.list");
  const canManage = useCanAccess("ROLES.ROLE", "MANAGE");
  const { mayChange } = useRoleRights();
  const about = useRoleAbout();
  const [query, setQuery] = React.useState("");
  const [showingArchived, setShowingArchived] = useArchivedView();
  const archivedColumns = useArchivedColumns();
  const invalidateRoles = useInvalidateRolesQuery();
  const invalidateOwnAccess = useInvalidateAccessQuery();
  const unarchive = useUnarchiveWithUndo({
    kind: "ROLE_UNARCHIVE",
    resource: "roles",
    // The reader may hold it themselves.
    invalidate: () => Promise.all([invalidateRoles(), invalidateOwnAccess()]),
  });
  const word = query.trim().toLocaleLowerCase();
  const gone = roles.filter((role) => role.archived && !unarchive.back.has(role.id));
  const listed = rolesInOrder(showingArchived ? gone : roles.filter((role) => !gone.includes(role)));
  const shown = listed.filter((role) => [role.name, about(role) ?? ""].some((text) => text.toLocaleLowerCase().includes(word)));
  return (
    <>
      <SettingsList
        className="max-w-[1000px]"
        find={t("find")}
        query={query}
        onQuery={setQuery}
        tools={
          <ArchivedToggle count={gone.length} showingArchived={showingArchived} onChange={setShowingArchived} />
        }
        endWidth={showingArchived ? ARCHIVED_END_WIDTH : undefined}
        columns={showingArchived ? archivedColumns(t("role")) : [
          { label: t("role"), width: "minmax(0,1fr)" },
          { label: t("who"), width: "150px" },
          { label: t("people"), width: "90px" },
        ]}
        nothingFound={word !== "" && shown.length === 0}
      >
        {shown.map((role) => showingArchived ? (
          <ArchivedRow
            key={role.id}
            item={{
              ...role,
              about: about(role),
              href: roleHref(role.id),
              onUnarchive: canManage && mayChange(role) ? () => void unarchive.start(role) : undefined,
            }}
            busy={unarchive.busy}
          />
        ) : (
          <SettingsRow key={role.id} href={roleHref(role.id)} title={role.name} mark={<RoleKindBadge role={role} />} about={about(role)}>
            <SettingsCell><Faces role={role} /></SettingsCell>
            <SettingsCell quiet>{role.userCount}</SettingsCell>
          </SettingsRow>
        ))}
      </SettingsList>
    </>
  );
};

const Faces: React.FC<{ role: Role }> = ({ role }) => {
  const t = useTranslations("roles.list");
  const count = role.userCount ?? 0;
  const faces = useRoleFaces(role.id, count > 0).data?.items ?? [];
  if (faces.length === 0) return null;
  return (
    <span className="flex items-center">
      {faces.map((person, at) => (
        <PersonFace key={person.id} person={person} className={cn("size-7", at > 0 && "-ml-1.5 ring-2 ring-card")} />
      ))}
      {count > faces.length && <span className="ml-2 text-label font-normal text-secondary tabular-nums">{t("more", { count: count - faces.length })}</span>}
    </span>
  );
};
