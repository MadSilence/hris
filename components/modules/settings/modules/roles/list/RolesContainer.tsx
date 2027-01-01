"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowDataTransferHorizontalIcon, Download01Icon, UserMultipleIcon, UserShield01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { ExportDataModal, triggerExportDownload } from "@/components/ui/ExportDataModal";
import { SettingsList, SettingsLoadError, SettingsPage, SettingsTabs } from "@/components/ui/SettingsSheet";
import type { Role } from "@/models/role/Role";
import { NewRoleDialog } from "../dialogs/NewRoleDialog";
import { useRoles } from "@/components/hooks/useRoles";
import { roleHref, ROLES_HREF } from "../page/RolePageContainer";
import { useRoleRights } from "../page/useRoleRights";
import { CompareRoles } from "./CompareRoles";
import { PeopleRoles } from "./PeopleRoles";
import { RolesList } from "./RolesList";
import { useHint } from "@/components/modules/hints";

const TABS = ["roles", "compare", "people"] as const;

export default function RolesContainer() {
  const t = useTranslations("roles");
  const roles = useRoles();
  const asked = useSearchParams()?.get("tab");
  const tab = TABS.find((one) => one === asked) ?? "roles";
  const compareHint = useHint("compare-roles", tab !== "compare" && (roles.data?.filter((role) => !role.archived).length ?? 0) > 2);
  if (roles.isError) return <SettingsLoadError error={roles.error} onRetry={() => void roles.refetch()} />;
  const all = roles.data;
  return (
    <SettingsPage
      title={t("title")}
      action={all && <Actions roles={all} />}
      tabs={
        <SettingsTabs
          label={t("title")}
          current={tab}
          tabs={[
            { id: "roles", label: t("tabs.roles"), href: ROLES_HREF, icon: UserShield01Icon, count: all?.filter((role) => !role.archived).length },
            { id: "compare", label: t("tabs.compare"), href: `${ROLES_HREF}?tab=compare`, icon: ArrowDataTransferHorizontalIcon, hint: compareHint },
            // Everyone has the default role, so its people are the company's.
            { id: "people", label: t("tabs.people"), href: `${ROLES_HREF}?tab=people`, icon: UserMultipleIcon, count: all?.find((role) => role.isDefault)?.userCount },
          ]}
        />
      }
    >
      {!all ? (
        <SettingsList
          loading
          className="max-w-[1000px]"
          find={t("list.find")}
          query=""
          onQuery={() => undefined}
          columns={[
            { label: t("list.role"), width: "minmax(0,1fr)" },
            { label: t("list.who"), width: "150px" },
            { label: t("list.people"), width: "90px" },
          ]}
        >
          {null}
        </SettingsList>
      ) : tab === "compare" ? <CompareRoles roles={all} /> : tab === "people" ? <PeopleRoles roles={all} /> : <RolesList roles={all} />}
    </SettingsPage>
  );
}

const Actions: React.FC<{ roles: Role[] }> = ({ roles }) => {
  const t = useTranslations("roles.list");
  const tSettings = useTranslations("settings");
  const router = useRouter();
  const { mayAdd, mayExport } = useRoleRights();
  const [open, setOpen] = React.useState<"add" | "export" | null>(null);
  return (
    <>
      {mayExport && (
        <Button type="button" size="icon" variant="secondary" aria-label={t("download")} onClick={() => setOpen("export")}>
          <Icon icon={Download01Icon} size="sm" />
        </Button>
      )}
      {mayAdd && (
        <Button
          type="button"
          glyph="add"
          onClick={() => setOpen("add")}
        >
          {t("add")}
        </Button>
      )}
      {/* Mounted while open: its cards read what every role gives. */}
      {open === "add" && <NewRoleDialog open roles={roles} onOpenChange={() => setOpen(null)} onCreated={(id) => router.push(roleHref(id))} />}
      <ExportDataModal
        isOpen={open === "export"}
        title={tSettings("roles.exportRoles.title")}
        description={tSettings("roles.exportRoles.description")}
        includedText={tSettings("roles.exportRoles.included")}
        onCancelAction={() => setOpen(null)}
        onConfirmAction={({ format }) => {
          void triggerExportDownload("/api/roles/export", format);
          setOpen(null);
        }}
      />
    </>
  );
};
