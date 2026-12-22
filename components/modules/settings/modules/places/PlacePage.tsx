"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Archive02Icon, ArchiveArrowUpIcon, Delete02Icon, Download01Icon } from "@hugeicons/core-free-icons";
import { AssignPeopleModal } from "@/components/audience/assignment/AssignPeopleModal";
import { assignedUsersQueryKey } from "@/components/audience/assignment/hooks/useAssignedUsers";
import { useAccess } from "@/components/auth/useAccess";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { useUrlState } from "@/components/utils/useUrlState";
import { ActionStatus } from "@/components/models/ActionStatus";
import { useRestoreAsking } from "@/components/modules/archive";
import { ExportDataModal, triggerExportDownload } from "@/components/modules/settings/shared/ExportDataModal";
import { SettingsPage, SettingsTabs } from "@/components/modules/settings/shared/SettingsSheet";
import { RowAction, RowActionDestructive, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { showError } from "@/lib/errors/errorToast";
import { reportError } from "@/lib/monitoring/reportError";
import { canAccess } from "@/models/access";
import type { Place } from "@/models/place";
import { PlacePeople } from "./PlacePeople";
import { PLACES, type PlaceKind } from "./places";

type Outcome = { status: ActionStatus; errorMessage?: string };
type Sending<V> = {
  mutate: (value: V, options: { onSuccess: (result: Outcome) => void; onError: (error: unknown) => void }) => void;
  isPending: boolean;
  data?: Outcome;
  reset: () => void;
};
export type PlaceDialogProps = {
  isOpen: boolean;
  isLoading: boolean;
  errorMessage: string | null;
  onConfirmAction: () => void;
  onRequestCloseAction: () => void;
};

type Props = {
  kind: PlaceKind;
  place: Place;
  mark?: React.ReactNode;
  archive: Sending<{ id: string }>;
  restore: { mutateAsync: (id: string) => Promise<Outcome> };
  remove: Sending<{ id: string }>;
  archiveDialog: (props: PlaceDialogProps) => React.ReactNode;
  deleteDialog: (props: PlaceDialogProps) => React.ReactNode;
  /** The Details tab. */
  children: React.ReactNode;
};

const refusal = (result?: Outcome) => (result?.status === ActionStatus.ERROR ? (result.errorMessage ?? null) : null);

/** One office or legal entity: its details, its people, and what can be done with the whole of it. */
export const PlacePage: React.FC<Props> = ({
  kind, place, mark, archive, restore, remove, archiveDialog, deleteDialog, children,
}) => {
  const t = useTranslations("structure");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const { access } = useAccess();
  const { href, api, resource } = PLACES[kind];
  const canEdit = canAccess({ access, resource, action: "EDIT" });
  const canDelete = canAccess({ access, resource, action: "MANAGE" });
  const { params } = useUrlState();
  const tab = params.get("tab") === "people" ? "people" : "details";
  const [open, setOpen] = React.useState<"assign" | "archive" | "delete" | "export" | null>(null);
  const restoring = useRestoreAsking({ resource: api, restore: (id) => restore.mutateAsync(id) });
  const page = `${href}/${place.id}`;

  const dialog = (name: "archive" | "delete", sending: Sending<{ id: string }>, done: () => void): PlaceDialogProps => ({
    isOpen: open === name,
    isLoading: sending.isPending,
    errorMessage: refusal(sending.data),
    onConfirmAction: () =>
      sending.mutate(
        { id: place.id },
        { onSuccess: (result) => { if (result.status === ActionStatus.SUCCESS) done(); }, onError: showError },
      ),
    onRequestCloseAction: () => {
      setOpen(null);
      sending.reset();
    },
  });

  return (
    <SettingsPage
      title={place.name}
      steps={[{ label: t("places.title"), href }]}
      mark={place.archived ? <StatusBadge status="archived" /> : mark}
      tabs={
        <SettingsTabs
          label={place.name}
          current={tab}
          tabs={[
            { id: "details", label: t("places.details"), href: page },
            { id: "people", label: t("places.people"), href: `${page}?tab=people`, count: place.assignedUsersCount },
          ]}
        />
      }
      action={
        <>
          {(canEdit || canDelete) && (
            <RowActionsMenu label={t(`${kind}.list.rowActions`)} trigger="secondary">
              {canEdit && (
                <RowAction icon={<Icon icon={Download01Icon} size="sm" />} onClick={() => setOpen("export")}>
                  {tCommon("actions.export")}
                </RowAction>
              )}
              {canEdit && (place.archived ? (
                <RowAction
                  icon={<Icon icon={ArchiveArrowUpIcon} size="sm" />}
                  onClick={() => void restoring.start(place)}
                  disabled={restoring.isPending}
                >
                  {t("places.unarchive")}
                </RowAction>
              ) : (
                <RowAction icon={<Icon icon={Archive02Icon} size="sm" />} onClick={() => setOpen("archive")}>
                  {tCommon("actions.archive")}
                </RowAction>
              ))}
              {canDelete && (
                <RowActionDestructive icon={<Icon icon={Delete02Icon} size="sm" />} onClick={() => setOpen("delete")}>
                  {tCommon("actions.delete")}
                </RowActionDestructive>
              )}
            </RowActionsMenu>
          )}
          {canEdit && !place.archived && (
            <Button type="button" onClick={() => setOpen("assign")}>{t("places.assignPeople")}</Button>
          )}
        </>
      }
    >
      {tab === "people" ? <PlacePeople kind={kind} place={place} canEdit={canEdit && !place.archived} /> : children}

      <AssignPeopleModal
        isOpen={open === "assign"}
        onCloseAction={() => setOpen(null)}
        basePath={`/${api}`}
        assignableId={place.id}
        assignableName={place.name}
        kind={kind === "offices" ? "office" : "legalEntity"}
        semantics="replace"
        invalidateKeys={[assignedUsersQueryKey(`/${api}`, place.id)]}
      />
      {archiveDialog(dialog("archive", archive, () => setOpen(null)))}
      {deleteDialog(dialog("delete", remove, () => router.push(href)))}
      {restoring.dialog}
      <ExportDataModal
        isOpen={open === "export"}
        title={t("places.exportNamed", { name: place.name })}
        description={t(`${kind}.details.exportDescription`)}
        includedText={t(`${kind}.details.exportIncluded`)}
        onCancelAction={() => setOpen(null)}
        onConfirmAction={async ({ format }) => {
          try {
            await triggerExportDownload(`/api/${api}/${place.id}/export`, format);
            setOpen(null);
          } catch (failure) {
            reportError(failure, "placeExport");
            showError(failure);
          }
        }}
      />
    </SettingsPage>
  );
};
