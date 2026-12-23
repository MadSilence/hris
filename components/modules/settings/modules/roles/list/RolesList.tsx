"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useCanAccess } from "@/components/auth/useAccess";
import { ArchivedItems } from "@/components/modules/settings/shared/ArchivedItems";
import { PersonFace } from "@/components/modules/settings/shared/PersonLine";
import { SettingsCell, SettingsList, SettingsRow } from "@/components/modules/settings/shared/SettingsSheet";
import { cn } from "@/lib/cn";
import type { Role } from "@/models/role/Role";
import { RoleKindBadge } from "./RoleKindBadge";
import { useRoleFaces } from "../hooks/useRoleFaces";
import { RoleActionDialog } from "../page/RoleActionDialog";
import { roleHref } from "../page/RolePageContainer";
import { useRoleRights } from "../page/useRoleRights";
import { rolesInOrder } from "../utils/roleOrder";
import { useRoleAbout } from "../utils/useRoleAbout";

/** Every role: what it is for and who has it. */
export const RolesList: React.FC<{ roles: Role[] }> = ({ roles }) => {
  const t = useTranslations("roles.list");
  const tArchived = useTranslations("roles.archived");
  const canManage = useCanAccess("ROLES.ROLE", "MANAGE");
  const { mayChange } = useRoleRights();
  const about = useRoleAbout();
  const [query, setQuery] = React.useState("");
  const [restoring, setRestoring] = React.useState<Role | null>(null);
  const word = query.trim().toLocaleLowerCase();
  const listed = rolesInOrder(roles.filter((role) => !role.archived));
  const shown = listed.filter((role) => [role.name, about(role) ?? ""].some((text) => text.toLocaleLowerCase().includes(word)));
  return (
    <>
      <SettingsList
        find={t("find")}
        query={query}
        onQuery={setQuery}
        tools={
          <ArchivedItems
            title={tArchived("title")}
            text={(restorable) => tArchived("text", { restorable: String(restorable) })}
            items={roles.filter((role) => role.archived).map((role) => ({
              id: role.id,
              name: role.name,
              archivedAt: role.archivedAt,
              archivedByName: role.archivedByName,
              href: roleHref(role.id),
              onUnarchive: canManage && mayChange(role) ? () => setRestoring(role) : undefined,
            }))}
          />
        }
        columns={[
          { label: t("role"), width: "minmax(0,2fr)" },
          { label: t("who"), width: "minmax(0,1fr)" },
          { label: t("people"), width: "80px" },
        ]}
        nothingFound={word !== "" && shown.length === 0}
      >
        {shown.map((role) => (
          <SettingsRow key={role.id} href={roleHref(role.id)} title={role.name} mark={<RoleKindBadge role={role} />} about={about(role)}>
            <SettingsCell><Faces role={role} /></SettingsCell>
            <SettingsCell quiet>{role.userCount}</SettingsCell>
          </SettingsRow>
        ))}
      </SettingsList>
      {restoring && (
        <RoleActionDialog
          kind="restore"
          role={restoring}
          allRoles={roles}
          onClose={() => setRestoring(null)}
          onDuplicated={() => undefined}
          onDeleted={() => undefined}
        />
      )}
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
