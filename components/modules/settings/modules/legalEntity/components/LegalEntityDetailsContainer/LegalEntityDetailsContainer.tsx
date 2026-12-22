"use client";

import { useTranslations } from "next-intl";
import { showError } from "@/lib/errors/errorToast";
import { messageForError } from "@/lib/errors/errorMessages";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FormError } from "@/components/feedback/FormError";
import { ReactNode, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useUrlState } from "@/components/utils/useUrlState";
import { useUnsavedChangesGuard } from "@/components/hooks/useUnsavedChangesGuard";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import { Building03Icon, Download01Icon, Location01Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import SettingsPageHeader from "@/components/layout/SettingsPageHeader/SettingsPageHeader";
import { Button } from "@/components/desact/button";
import { Label } from "@/components/desact/label";
import { DetailsField } from "@/components/modules/settings/shared/DetailsField";
import { Textarea } from "@/components/desact/textarea";
import { Separator } from "@/components/desact/separator";
import { HolidayCalendarBindingSection } from "@/components/modules/settings/modules/time/publicHolidays/components/HolidayCalendarBinding";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/desact/tabs";
import LegalEntityAssignedUsersTab from "@/components/modules/settings/modules/legalEntity/components/LegalEntityAssignedUsersTab/LegalEntityAssignedUsersTab";
import { useLegalEntity } from "@/components/modules/settings/modules/legalEntity/hooks/useLegalEntity";
import { useUpdateLegalEntityAction } from "@/components/modules/settings/modules/legalEntity/hooks/useUpdateLegalEntityAction";
import { useDeleteLegalEntityAction } from "@/components/modules/settings/modules/legalEntity/hooks/useDeleteLegalEntityAction";
import {
  useArchiveLegalEntityAction,
  useRestoreLegalEntityAction,
} from "@/components/modules/settings/modules/legalEntity/hooks/useArchiveLegalEntityAction";
import { DeleteLegalEntityModal } from "@/components/modules/settings/modules/legalEntity/components/modals/DeleteLegalEntityModal";
import { ArchiveLegalEntityModal } from "@/components/modules/settings/modules/legalEntity/components/modals/ArchiveLegalEntityModal";
import { ActionStatus } from "@/components/models/ActionStatus";
import { PermissionGate } from "@/components/auth/PermissionGate";
import type { LegalEntity } from "@/models/legalEntity";
import {
  LegalEntitySkeleton
} from "@/components/modules/settings/modules/legalEntity/components/LegalEntityDetailsContainer/LegalEntitySkeleton";
import {
  ExportDataModal,
  ExportDataFormValues,
  triggerExportDownload,
} from "@/components/modules/settings/shared/ExportDataModal";
import { AccessDenied } from "@/components/auth/AccessDenied";
import { ForbiddenError } from "@/components/clients/exceptions";
import { useDetachedPeopleImpact } from "@/components/modules/settings/shared/DetachedPeopleNotice";
import { useRestoreAsking } from "@/components/modules/archive";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { reportError } from "@/lib/monitoring/reportError";

const SCROLL_OFFSET = "calc(100cqh - 390px)";

type Props = {
  legalEntityId: string;
};

type FormValues = {
  name: string;
  description: string;
  registrationNumber: string;
  taxId: string;
  country: string;
  city: string;
  street: string;
  building: string;
  postCode: string;
};

type SectionTitleProps = {
  icon: ReactNode;
  title: string;
};

const mapEntity = (entity: LegalEntity): FormValues => ({
  name: entity.name ?? "",
  description: entity.description ?? "",
  registrationNumber: entity.registrationNumber ?? "",
  taxId: entity.taxId ?? "",
  country: entity.country ?? "",
  city: entity.city ?? "",
  street: entity.street ?? "",
  building: entity.building ?? "",
  postCode: entity.postCode ?? "",
});

export default function LegalEntityDetailsContainer({
  legalEntityId,
}: Props) {
  const router = useRouter();
  const t = useTranslations("structure.legalEntities");
  const tPlaces = useTranslations("structure.places");
  const tCommon = useTranslations("common");

  const { data, isLoading, error } = useLegalEntity();
  const updateAction = useUpdateLegalEntityAction();
  const deleteAction = useDeleteLegalEntityAction();
  const archiveAction = useArchiveLegalEntityAction();
  const restoreAction = useRestoreLegalEntityAction();
  const restoreFlow = useRestoreAsking({
    resource: "legal-entities",
    restore: (id) => restoreAction.mutateAsync(id),
  });

  const [isEditing, setIsEditing] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isArchiveOpen, setIsArchiveOpen] = useState(false);
  // Who deleting detaches, asked only while the Delete dialog is open.
  const deleteImpact = useDetachedPeopleImpact("legal-entities", legalEntityId, isDeleteOpen);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [values, setValues] = useState<FormValues | null>(null);
  const [openedVersion, setOpenedVersion] = useState<number | undefined>(undefined);

  const entity = useMemo(
    () => (data ?? []).find((item) => item.id === legalEntityId),
    [data, legalEntityId],
  );
  const { params, setParams } = useUrlState();
  const tab = params.get("tab") === "assigned" ? "assigned" : "general";
  const leaveGuard = useUnsavedChangesGuard(
    isEditing && values !== null && !!entity && JSON.stringify(values) !== JSON.stringify(mapEntity(entity)),
  );

  useEffect(() => {
    if (updateAction.data?.status !== ActionStatus.SUCCESS) return;

    setIsEditing(false);
    setValues(null);
  }, [updateAction.data?.status]);

  useEffect(() => {
    if (archiveAction.data?.status !== ActionStatus.SUCCESS) return;

    setIsArchiveOpen(false);
    setIsEditing(false);
    setValues(null);
  }, [archiveAction.data?.status]);

  useEffect(() => {
    if (deleteAction.data?.status !== ActionStatus.SUCCESS) return;

    router.push("/settings/general/legal-entities");
  }, [deleteAction.data?.status, router]);
  if (error instanceof ForbiddenError) return <AccessDenied/>;
  if (error) return <ErrorState error={error} />;

  if (isLoading) {
    return (
      <div>
        <LegalEntitySkeleton/>
      </div>
    );
  }

  if (!entity) {
    return <div className="py-6 text-body text-tertiary">{tPlaces("notFound")}</div>;
  }

  const current = values ?? mapEntity(entity);
  const isArchived = entity.archived;

  const handleArchive = () => {
    archiveAction.mutate({ id: entity.id });
  };

  const updateField = (key: keyof FormValues, value: string) => {
    setValues((prev) => ({
      ...(prev ?? mapEntity(entity)),
      [key]: value,
    }));
  };

  // Values and version are taken together when the form opens: a background refetch must not swap a newer
  // version in under older values.
  const handleEdit = () => {
    updateAction.reset();
    setValues(mapEntity(entity));
    setOpenedVersion(entity.version);
    setIsEditing(true);
  };

  const save = () =>
    updateAction.mutateAsync({
      id: entity.id,
      isSystem: entity.isSystem,
      ...current,
      version: openedVersion,
    });
  const handleSave = () => void save().catch(() => undefined);

  const handleCancel = () => {
    updateAction.reset();
    setIsEditing(false);
    setValues(null);
  };

  // The action answers with an envelope rather than throwing, so a refusal (E00409 among them) is
  // in `data`; `error` is only a failure to reach the action at all. Either way the form stays open.
  const saveError =
    updateAction.data?.status === ActionStatus.ERROR
      ? updateAction.data.errorMessage
      : updateAction.error
        ? messageForError(updateAction.error)
        : null;
  const fieldErrors = updateAction.data?.status === ActionStatus.ERROR ? updateAction.data.fieldErrors ?? {} : {};

  const handleExport = async ({ format }: ExportDataFormValues) => {
    try {
      await triggerExportDownload(`/api/legal-entities/${entity.id}/export`, format);
      setIsExportOpen(false);
    } catch (error) {
      reportError(error, "legalEntityExport");
      showError(error);
    }
  };

  return (
    <div className="space-y-6">
      <SettingsPageHeader
        title={entity.name}
        backHref="/settings/general/legal-entities"
      />

      <Tabs value={tab} onValueChange={(next) => setParams({ tab: next === "general" ? null : next })} className="w-full">
        <TabsList>
          <TabsTrigger value="general" className="flex items-center gap-2">
            <Icon icon={Building03Icon} size="sm" />
            {tPlaces("generalInformation")}
          </TabsTrigger>
          <TabsTrigger value="assigned" className="flex items-center gap-2">
            <Icon icon={UserGroupIcon} size="sm" />
            {tPlaces("assignedUsers")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="mt-8">
          <div className="space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-section-title text-primary">{tPlaces("generalInformation")}</h2>
                  {isArchived && (
                    <StatusBadge status="archived" className="font-normal" />
                  )}
                </div>
                <p className="text-body text-tertiary">
                  {t("details.intro")}
                </p>
              </div>

              <div className="flex flex-none items-center gap-3">
                {isEditing ? (
                  <>
                    {!isArchived && (
                      <PermissionGate resource="ORG.LEGAL_ENTITY" action="EDIT">
                        <Button type="button"
                          variant="secondary"
                          onClick={() => setIsArchiveOpen(true)}
                          disabled={updateAction.isPending || archiveAction.isPending}
                        >
                          {tCommon("actions.archive")}
                        </Button>
                      </PermissionGate>
                    )}
                    <PermissionGate resource="ORG.LEGAL_ENTITY" action="MANAGE">
                      <Button type="button"
                        variant="secondary"
                        onClick={() => setIsDeleteOpen(true)}
                        disabled={deleteAction.isPending}
                      >
                        {tCommon("actions.delete")}
                      </Button>
                    </PermissionGate>
                    <Button type="button"
                      variant="secondary"
                      onClick={handleCancel}
                      disabled={updateAction.isPending}
                    >
                      {tCommon("actions.cancel")}
                    </Button>
                    <Button type="button" onClick={handleSave} disabled={updateAction.isPending}>
                      {tCommon("actions.saveChanges")}
                    </Button>
                  </>
                ) : isArchived ? (
                  <>
                    <PermissionGate resource="ORG.LEGAL_ENTITY" action="EDIT">
                      <Button type="button" onClick={() => void restoreFlow.start(entity)} disabled={restoreFlow.isPending}>
                        {tPlaces("unarchive")}
                      </Button>
                    </PermissionGate>
                    <PermissionGate resource="ORG.LEGAL_ENTITY" action="MANAGE">
                      <Button type="button"
                        variant="secondary"
                        onClick={() => setIsDeleteOpen(true)}
                        disabled={deleteAction.isPending}
                      >
                        {tCommon("actions.delete")}
                      </Button>
                    </PermissionGate>
                    <PermissionGate resource="ORG.LEGAL_ENTITY" action="EDIT">
                      <Button type="button"
                        size="icon"
                        variant="secondary"
                        aria-label={t("details.export")}
                        onClick={() => setIsExportOpen(true)}
                      >
                        <Icon icon={Download01Icon} size="sm" />
                      </Button>
                    </PermissionGate>
                  </>
                ) : (
                  <>
                    <PermissionGate resource="ORG.LEGAL_ENTITY" action="EDIT">
                      <Button type="button" onClick={handleEdit}>{tCommon("actions.edit")}</Button>
                    </PermissionGate>
                    <PermissionGate resource="ORG.LEGAL_ENTITY" action="EDIT">
                      <Button type="button"
                        size="icon"
                        variant="secondary"
                        aria-label={t("details.export")}
                        onClick={() => setIsExportOpen(true)}
                      >
                        <Icon icon={Download01Icon} size="sm" />
                      </Button>
                    </PermissionGate>
                  </>
                )}
              </div>
            </div>

            {isEditing && <FormError message={saveError}/>}

            <div className="space-y-8 overflow-y-auto px-1" style={{ maxHeight: SCROLL_OFFSET }}>
              <div className="space-y-5">
        <SectionTitle icon={<Icon icon={Building03Icon} />} title={tPlaces("general")}/>

        <div className="grid gap-5 md:grid-cols-2">
          <DetailsField
            label={tCommon("fields.name")}
            value={current.name}
            isEditing={isEditing}
            onChange={(value) => updateField("name", value)}
            error={fieldErrors.name}
          />

          <DetailsField
            label={t("registrationNumber")}
            value={current.registrationNumber}
            isEditing={isEditing}
            onChange={(value) => updateField("registrationNumber", value)}
            error={fieldErrors.registrationNumber}
          />

          <DetailsField
            label={t("taxId")}
            value={current.taxId}
            isEditing={isEditing}
            onChange={(value) => updateField("taxId", value)}
            error={fieldErrors.taxId}
          />

          <div className="space-y-2 md:col-span-2">
            <Label>{tCommon("fields.description")}</Label>
            {isEditing ? (
              <Textarea
                value={current.description}
                onChange={(event) =>
                  updateField("description", event.currentTarget.value)
                }
                className="min-h-28"
              />
            ) : (
              <p className="text-body text-primary">
                {current.description}
              </p>
            )}
          </div>
        </div>
      </div>

      <Separator/>

      <div className="space-y-5">
        <SectionTitle icon={<Icon icon={Location01Icon} />} title={tPlaces("address")}/>

        <div className="grid gap-5 md:grid-cols-2">
          <DetailsField
            label={tPlaces("country")}
            value={current.country}
            isEditing={isEditing}
            onChange={(value) => updateField("country", value)}
            error={fieldErrors.country}
          />

          <DetailsField
            label={tPlaces("city")}
            value={current.city}
            isEditing={isEditing}
            onChange={(value) => updateField("city", value)}
            error={fieldErrors.city}
          />

          <DetailsField
            label={tPlaces("street")}
            value={current.street}
            isEditing={isEditing}
            onChange={(value) => updateField("street", value)}
            error={fieldErrors.street}
          />

          <DetailsField
            label={tPlaces("building")}
            value={current.building}
            isEditing={isEditing}
            onChange={(value) => updateField("building", value)}
            error={fieldErrors.building}
          />

          <DetailsField
            label={tPlaces("postCode")}
            value={current.postCode}
            isEditing={isEditing}
            onChange={(value) => updateField("postCode", value)}
            error={fieldErrors.postCode}
          />
        </div>
      </div>

      <Separator/>

      <HolidayCalendarBindingSection
        kind="LEGAL_ENTITY"
        refId={entity.id}
        placeName={entity.name}
        readOnly={isArchived}
      />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="assigned" className="mt-8">
          <LegalEntityAssignedUsersTab entity={entity}/>
        </TabsContent>
      </Tabs>

      <DeleteLegalEntityModal
        isOpen={isDeleteOpen}
        isLoading={deleteAction.isPending}
        entity={entity}
        impact={deleteImpact.data}
        impactLoading={deleteImpact.isLoading}
        impactError={deleteImpact.isError}
        errorMessage={deleteAction.data?.status === ActionStatus.ERROR ? deleteAction.data.errorMessage : null}
        onConfirmAction={() =>
          deleteAction.mutate(
            { id: entity.id },
            {
              onSuccess: (result) => {
                if (result.status === ActionStatus.SUCCESS) setIsDeleteOpen(false);
              },
              onError: showError,
            },
          )
        }
        onRequestCloseAction={() => {
          setIsDeleteOpen(false);
          deleteAction.reset();
        }}
      />

      {restoreFlow.dialog}

      <ArchiveLegalEntityModal
        isOpen={isArchiveOpen}
        isLoading={archiveAction.isPending}
        errorMessage={archiveAction.data?.status === ActionStatus.ERROR ? archiveAction.data.errorMessage : null}
        entity={entity}
        onConfirmAction={handleArchive}
        onRequestCloseAction={() => {
          setIsArchiveOpen(false);
          archiveAction.reset();
        }}
      />

      <ExportDataModal
        isOpen={isExportOpen}
        title={tPlaces("exportNamed", { name: entity.name })}
        description={t("details.exportDescription")}
        includedText={t("details.exportIncluded")}
        onCancelAction={() => setIsExportOpen(false)}
        onConfirmAction={handleExport}
      />

      <ConfirmCancelModal
        isOpen={leaveGuard.pendingHref !== null}
        onCancelAction={leaveGuard.stay}
        onConfirmAction={leaveGuard.leave}
        onSaveAction={async () => (await save()).status === ActionStatus.SUCCESS}
        changedName={entity.name}
      />
    </div>
  );
}

const SectionTitle = ({ icon, title }: SectionTitleProps) => (
  <div className="flex items-center gap-2">
    {icon}
    <h2 className="text-body font-semibold">{title}</h2>
  </div>
);

