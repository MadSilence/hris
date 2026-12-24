"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Download01Icon, Layers01Icon } from "@hugeicons/core-free-icons";
import { useAccess } from "@/components/auth/useAccess";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { EmptyState } from "@/components/feedback/EmptyState";
import { useRestoreAsking } from "@/components/modules/archive";
import { ArchivedItems } from "@/components/modules/settings/shared/ArchivedItems";
import { ExportDataModal, triggerExportDownload } from "@/components/modules/settings/shared/ExportDataModal";
import { SettingsList, SettingsLoadError, SettingsPage, SettingsSheetSkeleton } from "@/components/modules/settings/shared/SettingsSheet";
import { messageForError } from "@/lib/errors/errorMessages";
import { showError } from "@/lib/errors/errorToast";
import { canAccess } from "@/models/access";
import type { JobFamily } from "@/models/job";
import { AddFamilyRow } from "./AddFamilyRow";
import { AddRoleRow } from "./AddRoleRow";
import { archivedInCatalog, familyRows, JOB_CATALOG_HREF, levelsInUse, type RoleRow } from "./catalogRows";
import { FamilyActions, RestoreFamily } from "./FamilyActions";
import { FamilyRow } from "./FamilyRow";
import { useJobFamilies, useJobLevelLadder, useOpenJobRoleLevel, useRestoreJobRole } from "./hooks/useJobCatalog";
import { LevelsDialog } from "./LevelsDialog";
import { MatrixRow } from "./MatrixRow";
import { StartLevels } from "./StartLevels";

/** The roles added in this go stay last, in the order they were typed, until the row is closed. */
const freshLast = (roles: RoleRow[], fresh: readonly string[]): RoleRow[] => [
  ...roles.filter((role) => !fresh.includes(role.id)),
  ...fresh.flatMap((id) => roles.filter((role) => role.id === id)),
];

/** Settings › Job catalog: families, their roles and the levels each is open at. */
export default function JobCatalogContainer() {
  const t = useTranslations("structure.jobCatalog");
  const tShared = useTranslations("structure.shared.archived");
  const { access } = useAccess();
  const may = (resource: "JOBS.FAMILY" | "JOBS.TITLE" | "JOBS.LEVEL", action: "VIEW" | "EDIT" | "MANAGE") =>
    canAccess({ access, resource, action });
  const editsFamilies = may("JOBS.FAMILY", "EDIT");
  const editsRoles = may("JOBS.TITLE", "EDIT");
  const editsLevels = may("JOBS.LEVEL", "EDIT");
  const seesLevels = may("JOBS.LEVEL", "VIEW");
  const opensRoles = may("JOBS.TITLE", "VIEW");

  const families = useJobFamilies();
  const ladder = useJobLevelLadder(seesLevels);
  const openLevel = useOpenJobRoleLevel();
  const [query, setQuery] = React.useState("");
  const restoreRole = useRestoreJobRole();
  const restoring = useRestoreAsking({ resource: "job-roles", restore: (id) => restoreRole.mutateAsync(id) });
  const [restoringFamily, setRestoringFamily] = React.useState<JobFamily | null>(null);
  const [folded, setFolded] = React.useState<ReadonlySet<string>>(new Set());
  const [addingFamily, setAddingFamily] = React.useState(false);
  const [addingTo, setAddingTo] = React.useState<string | null>(null);
  const [fresh, setFresh] = React.useState<readonly string[]>([]);
  const [editingLevels, setEditingLevels] = React.useState(false);
  const [exporting, setExporting] = React.useState(false);
  const [exportError, setExportError] = React.useState<string | null>(null);

  const failed = families.isError ? families : ladder.isError ? ladder : null;
  if (failed) {
    return <SettingsLoadError error={failed.error} onRetry={() => { void families.refetch(); if (seesLevels) void ladder.refetch(); }} />;
  }

  const loading = families.data === undefined || (seesLevels && ladder.data === undefined);
  const all = families.data ?? [];
  const levels = ladder.data?.levels ?? levelsInUse(all);
  const atStart = !loading && editsLevels && all.length === 0 && levels.length === 0 && !ladder.data?.unused && !addingFamily;

  const startFamily = () => {
    setQuery("");
    setAddingTo(null);
    setFolded(new Set(all.map((family) => family.id)));
    setAddingFamily(true);
  };
  const startRole = (familyId: string | null) => {
    setFresh([]);
    setAddingTo(familyId);
  };

  if (atStart) {
    return (
      <SettingsPage title={t("page.title")}>
        <StartLevels version={ladder.data?.version} onSaved={() => editsFamilies && setAddingFamily(true)} />
      </SettingsPage>
    );
  }
  if (loading) {
    return <SettingsPage title={t("page.title")}><SettingsSheetSkeleton sections={[2, 2]} /></SettingsPage>;
  }

  const words = query.trim();
  const rows = familyRows(all, words);
  const live = all.filter((family) => !family.archived);
  const gone = archivedInCatalog(all);
  const nothingYet = live.length === 0 && !addingFamily;
  const add = editsFamilies && <Button type="button" glyph="add" onClick={startFamily}>{t("page.addFamily")}</Button>;
  const toggle = (id: string) => {
    const next = new Set(folded);
    if (!next.delete(id)) next.add(id);
    setFolded(next);
  };

  return (
    <SettingsPage
      title={t("page.title")}
      action={
        <>
          {editsFamilies && all.length > 0 && (
            <Button type="button" size="icon" variant="secondary" aria-label={t("export.title")} onClick={() => setExporting(true)}>
              <Icon icon={Download01Icon} size="sm" />
            </Button>
          )}
          {!nothingYet && add}
        </>
      }
    >
      <SettingsList
        wide={levels.length > 0}
        minWidth={levels.length > 0 ? 422 + 96 * levels.length : undefined}
        find={t("list.find")}
        query={query}
        onQuery={setQuery}
        tools={
          <>
            <ArchivedItems
              title={t("archived.title")}
              busy={restoring.isPending || restoringFamily !== null}
              items={gone.map(({ family, role, roles, ...stamp }) =>
                role
                  ? {
                      ...stamp,
                      ...role,
                      about: family.name,
                      href: opensRoles ? `${JOB_CATALOG_HREF}/${role.id}` : undefined,
                      onUnarchive: editsRoles ? () => void restoring.start(role) : undefined,
                    }
                  : {
                      ...stamp,
                      id: family.id,
                      name: family.name,
                      about: t("archived.family", { count: roles }),
                      onUnarchive: editsFamilies ? () => setRestoringFamily(family) : undefined,
                      more: <FamilyActions family={family} />,
                    },
              )}
            />
            {editsLevels && (
              <Button type="button" size="sm" variant="secondary" onClick={() => setEditingLevels(true)}>
                <Icon icon={Layers01Icon} size="sm" className="text-tertiary" />
                {levels.length > 0 ? t("list.editLevels") : t("list.addLevels")}
              </Button>
            )}
          </>
        }
        columns={[
          { label: t("list.role"), width: "minmax(220px,1fr)" },
          ...levels.map((level) => ({ label: level.name, width: "80px", center: true })),
          { label: t("list.people"), width: "70px" },
        ]}
        nothingFound={words !== "" && rows.length === 0}
        nothingHint={t("list.nothingHint")}
        empty={
          nothingYet && (
            <div className="border-t border-divider py-12">
              <EmptyState scene="team-and-org" title={gone.length > 0 ? tShared("emptyTitle") : t("list.emptyTitle")} description={gone.length > 0 ? tShared("emptyText") : t("list.emptyText")} action={add} />
            </div>
          )
        }
      >
        {rows.map(({ family, roles, people }) => {
          const open = words !== "" || !folded.has(family.id);
          const adding = addingTo === family.id;
          return (
            <React.Fragment key={family.id}>
              <FamilyRow
                family={family}
                roles={roles.length}
                people={people}
                open={open}
                onToggle={words === "" ? () => toggle(family.id) : undefined}
              />
              {open && (adding ? freshLast(roles, fresh) : roles).map((role) => (
                <MatrixRow
                  key={role.id}
                  role={role}
                  levels={levels}
                  query={words}
                  fresh={adding && fresh.includes(role.id)}
                  linked={opensRoles}
                  onOpenLevel={
                    editsRoles
                      ? (levelId) => openLevel.mutate({ id: role.id, levelId }, { onError: showError })
                      : undefined
                  }
                  busyLevel={openLevel.isPending && openLevel.variables.id === role.id ? openLevel.variables.levelId : null}
                />
              ))}
              {open && editsRoles && words === "" && (
                <AddRoleRow
                  family={family}
                  levels={levels}
                  adding={adding}
                  onStart={() => startRole(family.id)}
                  onAdded={(id) => setFresh((before) => [...before, id])}
                  onClose={() => startRole(null)}
                />
              )}
            </React.Fragment>
          );
        })}
        {addingFamily && (
          <AddFamilyRow
            onClose={() => setAddingFamily(false)}
            onAdded={(id) => {
              setAddingFamily(false);
              if (editsRoles) startRole(id);
            }}
          />
        )}
      </SettingsList>

      {restoring.dialog}
      {restoringFamily && <RestoreFamily family={restoringFamily} onFinished={() => setRestoringFamily(null)} />}
      {editingLevels && <LevelsDialog levels={levels} version={ladder.data?.version} onClose={() => setEditingLevels(false)} />}
      <ExportDataModal
        isOpen={exporting}
        title={t("export.title")}
        description={t("export.description")}
        includedText={t("export.included")}
        errorMessage={exportError}
        onCancelAction={() => setExporting(false)}
        onConfirmAction={async ({ format }) => {
          setExportError(null);
          try {
            await triggerExportDownload("/api/job-family/export", format);
            setExporting(false);
          } catch (error) {
            setExportError(messageForError(error));
          }
        }}
      />
    </SettingsPage>
  );
}
