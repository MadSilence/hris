"use client";

import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/desact/tabs";
import { Shield01Icon, UserGroupIcon, ViewIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import FieldAccessContainer
  from "@/components/modules/settings/modules/roles/components/RoleDetailsContainer/modules/FieldAccess/FieldAccessContainer";
import RolePermissionsContainer
  from "@/components/modules/settings/modules/roles/components/RoleDetailsContainer/modules/Permissions/RolePermissionsContainer";
import type { Role } from "@/models/role/Role";
import AssignedUsersModule
  from "@/components/modules/settings/modules/roles/components/RoleDetailsContainer/modules/AssignedUsers/AssignedUsersModule";

const TABS = ["assigned", "permissions", "field-access"] as const;
type RoleTab = (typeof TABS)[number];
const isRoleTab = (value: string | null | undefined): value is RoleTab => TABS.includes(value as RoleTab);

export interface RoleDetailsViewProps {
  roleId: string;
  /** Undefined while the list loads. */
  role?: Role;
  /** Every holder, from the role list — the tab's own list loads a page at a time. */
  holderCount?: number;
  isLoading?: boolean;
}

export default function RoleDetailsView({ roleId, role, holderCount, isLoading = false }: RoleDetailsViewProps) {
  const t = useTranslations("settings");
  // A link may name the tab to open on — a notification about a role's field access opens on Field access.
  const requestedTab = useSearchParams()?.get("tab");
  const initialTab: RoleTab = isRoleTab(requestedTab) ? requestedTab : "assigned";

  return (
    <div className="space-y-4">

      <Tabs defaultValue={initialTab} className="w-full">
        <TabsList>
          <TabsTrigger value="assigned" className="flex items-center gap-2">
            <Icon icon={UserGroupIcon} size="sm" />
            {t("roles.detail.tabs.assigned")}
            {holderCount != null && (
              <span className="text-tertiary">({holderCount})</span>
            )}
          </TabsTrigger>
          <TabsTrigger value="permissions" className="flex items-center gap-2">
            <Icon icon={Shield01Icon} size="sm" />
            {t("roles.detail.tabs.permissions")}
          </TabsTrigger>
          <TabsTrigger value="field-access" className="flex items-center gap-2">
            <Icon icon={ViewIcon} size="sm" />
            {t("roles.detail.tabs.fieldAccess")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="assigned" className="mt-8">
          <AssignedUsersModule roleId={roleId} role={role} isLoading={isLoading}/>
        </TabsContent>

        <TabsContent value="permissions" className="mt-8">
          <RolePermissionsContainer roleId={roleId}/>
        </TabsContent>

        <TabsContent value="field-access" className="mt-8">
          <FieldAccessContainer roleId={roleId}/>
        </TabsContent>
      </Tabs>
    </div>
  );
}
