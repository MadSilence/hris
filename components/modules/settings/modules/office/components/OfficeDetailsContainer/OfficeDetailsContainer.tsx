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
import { Building03Icon, Download01Icon, Location01Icon, Mail01Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";

import SettingsPageHeader from "@/components/layout/SettingsPageHeader/SettingsPageHeader";
import { Button } from "@/components/desact/button";
import { Badge } from "@/components/desact/badge";
import { Label } from "@/components/desact/label";
import { DetailsField } from "@/components/modules/settings/shared/DetailsField";
import { Textarea } from "@/components/desact/textarea";
import { Separator } from "@/components/desact/separator";
import { Checkbox } from "@/components/desact/checkbox";
import { HolidayCalendarBindingSection } from "@/components/modules/settings/modules/time/publicHolidays/components/HolidayCalendarBinding";

import { useOffice } from "@/components/modules/settings/modules/office/hooks/useOffice";
import { useUpdateOfficeAction } from "@/components/modules/settings/modules/office/hooks/useUpdateOfficeAction";
import { useDeleteOfficeAction } from "@/components/modules/settings/modules/office/hooks/useDeleteOfficeAction";
import {
  useArchiveOfficeAction,
  useRestoreOfficeAction,
} from "@/components/modules/settings/modules/office/hooks/useArchiveOfficeAction";
import { DeleteOfficeModal } from "@/components/modules/settings/modules/office/components/modals/DeleteOfficeModal";
import { ArchiveOfficeModal } from "@/components/modules/settings/modules/office/components/modals/ArchiveOfficeModal";
import { OfficeSkeleton } from "@/components/modules/settings/modules/office/components/OfficeDetailsContainer/OfficeSkeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/desact/tabs";
import OfficeAssignedUsersTab from "@/components/modules/settings/modules/office/components/OfficeAssignedUsersTab/OfficeAssignedUsersTab";

import { ActionStatus } from "@/components/models/ActionStatus";
import { PermissionGate } from "@/components/auth/PermissionGate";
import type { Office } from "@/models/office";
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
  officeId: string;
};

type FormValues = {
  name: string;
  description: string;
  country: string;
  city: string;
  street: string;
  building: string;
  postCode: string;
  email: string;
  phone: string;
  isRemote: boolean;
};

type TextField = Exclude<keyof FormValues, "isRemote">;

type SectionTitleProps = {
  icon: ReactNode;
  title: string;
};

const mapOffice = (office: Office): FormValues => ({
  name: office.name ?? "",
  description: office.description ?? "",
  country: office.country ?? "",
  city: office.city ?? "",
  street: office.street ?? "",
  building: office.building ?? "",
  postCode: office.postCode ?? "",
  email: office.email ?? "",
  phone: office.phone ?? "",
  isRemote: office.isRemote ?? false,
});

export default function OfficeDetailsContainer({ officeId }: Props) {
  const router = useRouter();
  const t = useTranslations("structure.offices");
  const tPlaces = useTranslations("structure.places");
  const tCommon = useTranslations("common");

  const { data, isLoading, error } = useOffice();
  const updateAction = useUpdateOfficeAction();
  const deleteAction = useDeleteOfficeAction();
  const archiveAction = useArchiveOfficeAction();
  const restoreAction = useRestoreOfficeAction();
  const restoreFlow = useRestoreAsking({
    resource: "offices",
    restore: (id) => restoreAction.mutateAsync(id),
  });

  const [isEditing, setIsEditing] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isArchiveOpen, setIsArchiveOpen] = useState(false);
  // Who deleting detaches, asked only while the Delete dialog is open.
  const deleteImpact = useDetachedPeopleImpact("offices", officeId, isDeleteOpen);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [values, setValues] = useState<FormValues | null>(null);
  const [openedVersion, setOpenedVersion] = useState<number | undefined>(undefined);

  const office = useMemo(
    () => (data ?? []).find((item) => item.id === officeId),
    [data, officeId],
  );
  const { params, setParams } = useUrlState();
  const tab = params.get("tab") === "assigned" ? "assigned" : "general";
  const leaveGuard = useUnsavedChangesGuard(
    isEditing && values !== null && !!office && JSON.stringify(values) !== JSON.stringify(mapOffice(office)),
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

    router.push("/settings/general/offices");
  }, [deleteAction.data?.status, router]);
  if (error instanceof ForbiddenError) return <AccessDenied/>;
  if (error) return <ErrorState error={error} />;

  if (isLoading) {
    return <OfficeSkeleton/>;
  }

  if (!office) {
    return (
      <div className="py-6 text-body text-tertiary">
        {t("details.notFound")}
      </div>
    );
  }

  const current = values ?? mapOffice(office);
  const isArchived = office.archived;

  const handleArchive = () => {
    archiveAction.mutate({ id: office.id });
  };

  const updateField = (key: TextField, value: string) => {
    setValues((prev) => ({
      ...(prev ?? mapOffice(office)),
      [key]: value,
    }));
  };

  const updateRemote = (value: boolean) => {
    setValues((prev) => ({
      ...(prev ?? mapOffice(office)),
      isRemote: value,
    }));
  };

  // Values and version are taken together when the form opens: a background refetch must not swap a newer
  // version in under older values.
  const handleEdit = () => {
    updateAction.reset();
    setValues(mapOffice(office));
    setOpenedVersion(office.version);
    setIsEditing(true);
  };

  const save = () =>
    updateAction.mutateAsync({
      id: office.id,
      isSystem: office.isSystem,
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
      await triggerExportDownload(`/api/offices/${office.id}/export`, format);
      setIsExportOpen(false);
    } catch (error) {
      reportError(error, "officeExport");
      showError(error);
    }
  };

  return (
    <div className="space-y-6">
      <SettingsPageHeader
        title={office.name}
        backHref="/settings/general/offices"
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
                  {office.isRemote && (
                    <Badge variant="neutral" className="font-normal">
                      {t("remote")}
                    </Badge>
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
                      <PermissionGate resource="ORG.OFFICE" action="EDIT">
                        <Button type="button"
                          variant="secondary"
                          onClick={() => setIsArchiveOpen(true)}
                          disabled={updateAction.isPending || archiveAction.isPending}
                        >
                          {tCommon("actions.archive")}
                        </Button>
                      </PermissionGate>
                    )}
                    <PermissionGate resource="ORG.OFFICE" action="MANAGE">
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
                    <PermissionGate resource="ORG.OFFICE" action="EDIT">
                      <Button type="button" onClick={() => void restoreFlow.start(office)} disabled={restoreFlow.isPending}>
                        {tPlaces("unarchive")}
                      </Button>
                    </PermissionGate>
                    <PermissionGate resource="ORG.OFFICE" action="MANAGE">
                      <Button type="button"
                        variant="secondary"
                        onClick={() => setIsDeleteOpen(true)}
                        disabled={deleteAction.isPending}
                      >
                        {tCommon("actions.delete")}
                      </Button>
                    </PermissionGate>
                    <PermissionGate resource="ORG.OFFICE" action="EDIT">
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
                    <PermissionGate resource="ORG.OFFICE" action="EDIT">
                      <Button type="button" onClick={handleEdit}>{tCommon("actions.edit")}</Button>
                    </PermissionGate>
                    <PermissionGate resource="ORG.OFFICE" action="EDIT">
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

          <div className="space-y-2">
            <Label htmlFor="office-remote">{t("remote")}</Label>
            {isEditing ? (
              <label className="flex items-center gap-2 text-body text-primary">
                <Checkbox
                  id="office-remote"
                  checked={current.isRemote}
                  onCheckedChange={(c) => updateRemote(c === true)}
                />
                {t("remoteHint")}
              </label>
            ) : (
              <p className="text-body text-primary">{current.isRemote ? tCommon("values.yes") : tCommon("values.no")}</p>
            )}
          </div>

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

      <div className="space-y-5">
        <SectionTitle icon={<Icon icon={Mail01Icon} />} title={t("details.contact")}/>

        <div className="grid gap-5 md:grid-cols-2">
          <DetailsField
            label={tCommon("fields.email")}
            value={current.email}
            isEditing={isEditing}
            onChange={(value) => updateField("email", value)}
            error={fieldErrors.email}
          />

          <DetailsField
            label={t("phone")}
            value={current.phone}
            isEditing={isEditing}
            onChange={(value) => updateField("phone", value)}
            error={fieldErrors.phone}
          />
        </div>
      </div>

      <Separator/>

      <HolidayCalendarBindingSection
        kind="OFFICE"
        refId={office.id}
        placeName={office.name}
        readOnly={isArchived}
      />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="assigned" className="mt-8">
          <OfficeAssignedUsersTab office={office}/>
        </TabsContent>
      </Tabs>

      <DeleteOfficeModal
        isOpen={isDeleteOpen}
        isLoading={deleteAction.isPending}
        office={office}
        impact={deleteImpact.data}
        impactLoading={deleteImpact.isLoading}
        impactError={deleteImpact.isError}
        errorMessage={deleteAction.data?.status === ActionStatus.ERROR ? deleteAction.data.errorMessage : null}
        onConfirmAction={() =>
          deleteAction.mutate(
            { id: office.id },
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

      <ArchiveOfficeModal
        isOpen={isArchiveOpen}
        isLoading={archiveAction.isPending}
        errorMessage={archiveAction.data?.status === ActionStatus.ERROR ? archiveAction.data.errorMessage : null}
        office={office}
        onConfirmAction={handleArchive}
        onRequestCloseAction={() => {
          setIsArchiveOpen(false);
          archiveAction.reset();
        }}
      />

      <ExportDataModal
        isOpen={isExportOpen}
        title={tPlaces("exportNamed", { name: office.name })}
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
        changedName={office.name}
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

