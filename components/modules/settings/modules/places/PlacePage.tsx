"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Archive02Icon, Delete02Icon, Download01Icon } from "@hugeicons/core-free-icons";
import { AssignPeopleModal } from "@/components/audience/assignment/AssignPeopleModal";
import { useAccess } from "@/components/auth/useAccess";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { useReferenceOptions } from "@/components/hooks/useReferenceOptions";
import { useUrlState } from "@/components/utils/useUrlState";
import { ActionStatus } from "@/components/models/ActionStatus";
import { useRestoreAsking } from "@/components/modules/archive";
import { ArchivedPill, UnarchiveButton } from "@/components/modules/settings/shared/ArchivedItems";
import { EndPlace } from "@/components/modules/settings/shared/EndPlace";
import { ExportDataModal, triggerExportDownload } from "@/components/modules/settings/shared/ExportDataModal";
import { SettingsPage, SettingsTabs } from "@/components/modules/settings/shared/SettingsSheet";
import { LEGAL_ENTITIES_QUERY_KEY } from "@/components/modules/settings/modules/legalEntity/hooks/useLegalEntity/useLegalEntity";
import { OFFICES_QUERY_KEY } from "@/components/modules/settings/modules/office/hooks/useOffice/useOffice";
import { RowAction, RowActionDestructive, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { reportError } from "@/lib/monitoring/reportError";
import { canAccess } from "@/models/access";
import type { Place } from "@/models/place";
import { PlacePeople } from "./PlacePeople";
import { PLACES, type PlaceKind } from "./places";

type Outcome = { status: ActionStatus; errorMessage?: string };
type Sending = { mutateAsync: (value: { id: string }) => Promise<Outcome> };

type Props = {
  kind: PlaceKind;
  place: Place;
  mark?: React.ReactNode;
  archive: Sending;
  restore: { mutateAsync: (id: string) => Promise<Outcome> };
  remove: Sending;
  /** What else its archive takes. */
  archiveNote?: string;
  /** The Details tab. */
  children: React.ReactNode;
};

/** One office or legal entity: its details, its people, and what can be done with the whole of it. */
export const PlacePage: React.FC<Props> = ({
  kind, place, mark, archive, restore, remove, archiveNote, children,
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
  const others = useReferenceOptions(kind, open === "archive" || open === "delete");

  return (
    <SettingsPage
      title={place.name}
      steps={[{ label: t("places.title"), href }]}
      mark={!place.archived && mark}
      under={place.archived && <ArchivedPill item={place} />}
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
              {canEdit && !place.archived && (
                <RowAction icon={<Icon icon={Archive02Icon} size="sm" />} onClick={() => setOpen("archive")}>
                  {t(`${kind}.menu.archive`)}
                </RowAction>
              )}
              {canDelete && (
                <RowActionDestructive icon={<Icon icon={Delete02Icon} size="sm" />} onClick={() => setOpen("delete")}>
                  {t(`${kind}.menu.delete`)}
                </RowActionDestructive>
              )}
            </RowActionsMenu>
          )}
          {canEdit && place.archived && <UnarchiveButton busy={restoring.isPending} onClick={() => void restoring.start(place)} />}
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
        invalidateKeys={[[kind === "offices" ? OFFICES_QUERY_KEY : LEGAL_ENTITIES_QUERY_KEY]]}
      />
      {(open === "archive" || open === "delete") && (
        <EndPlace
          kind={api}
          id={place.id}
          name={place.name}
          ending={open}
          targets={{
            options: others.options.filter((one) => one.id !== place.id).map((one) => ({ value: one.id, label: one.label })),
            isLoading: others.isLoading,
            isError: others.isError,
          }}
          canMove={canEdit}
          archiveNote={archiveNote}
          onEndAction={async () => {
            unwrapAction(await (open === "archive" ? archive : remove).mutateAsync({ id: place.id }));
            if (open === "archive") setOpen(null);
            else router.push(href);
          }}
          onCloseAction={() => setOpen(null)}
        />
      )}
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
          }
        }}
      />
    </SettingsPage>
  );
};
