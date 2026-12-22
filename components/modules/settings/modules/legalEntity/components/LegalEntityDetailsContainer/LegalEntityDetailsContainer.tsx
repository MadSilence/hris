"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { BankIcon, Location01Icon, SignatureIcon } from "@hugeicons/core-free-icons";
import { useAccess } from "@/components/auth/useAccess";
import { Input } from "@/components/desact/input";
import { EmptyState } from "@/components/feedback/EmptyState";
import { useUnsavedChangesGuard } from "@/components/hooks/useUnsavedChangesGuard";
import { ActionStatus } from "@/components/models/ActionStatus";
import { ArchiveLegalEntityModal } from "@/components/modules/settings/modules/legalEntity/components/modals/ArchiveLegalEntityModal";
import { DeleteLegalEntityModal } from "@/components/modules/settings/modules/legalEntity/components/modals/DeleteLegalEntityModal";
import { RegistrationFields } from "@/components/modules/settings/modules/legalEntity/components/RegistrationFields";
import {
  useArchiveLegalEntityAction,
  useRestoreLegalEntityAction,
} from "@/components/modules/settings/modules/legalEntity/hooks/useArchiveLegalEntityAction";
import { useDeleteLegalEntityAction } from "@/components/modules/settings/modules/legalEntity/hooks/useDeleteLegalEntityAction";
import { useLegalEntity } from "@/components/modules/settings/modules/legalEntity/hooks/useLegalEntity";
import { useUpdateLegalEntityAction } from "@/components/modules/settings/modules/legalEntity/hooks/useUpdateLegalEntityAction";
import {
  AddressFields,
  addressLine,
  addressValues,
  PlacePage,
  PLACES,
  usePlaceDraft,
  type PlaceDialogProps,
} from "@/components/modules/settings/modules/places";
import { useDetachedPeopleImpact } from "@/components/modules/settings/shared/DetachedPeopleNotice";
import {
  SettingsField,
  SettingsLoadError,
  SettingsPage,
  SettingsSaveRow,
  SettingsSection,
  SettingsSheet,
  SettingsSheetSkeleton,
  SettingsValue,
} from "@/components/modules/settings/shared/SettingsSheet";
import { UserPickerField } from "@/components/modules/settings/shared/UserPickerField/UserPickerField";
import { useDocumentTemplates } from "@/components/modules/signing/hooks/useDocumentsSection";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { useDateFormatter, useDisplayLanguage } from "@/lib/date";
import { messageForError } from "@/lib/errors/errorMessages";
import { canAccess } from "@/models/access";
import { countryName } from "@/models/attribute/managedCatalogs";
import type { LegalEntity } from "@/models/legalEntity";
import type { PlacePerson } from "@/models/place";
import { displayName } from "@/models/user/personName";

const valuesOf = (entity: LegalEntity) => ({
  ...addressValues(entity),
  name: entity.name,
  registrationNumber: entity.registrationNumber ?? "",
  taxId: entity.taxId ?? "",
  registeredOn: entity.registeredOn ?? "",
  signer: (entity.defaultSigner ?? null) as PlacePerson | null,
  templateId: entity.defaultTemplateId ?? null,
});

export default function LegalEntityDetailsContainer({ legalEntityId }: { legalEntityId: string }) {
  const t = useTranslations("structure");
  const { data, error, refetch } = useLegalEntity();
  if (error) return <SettingsLoadError error={error} onRetry={() => void refetch()} />;

  const steps = [{ label: t("places.title"), href: PLACES.legalEntities.href }];
  const entity = data?.find((one) => one.id === legalEntityId);
  if (entity) return <LegalEntityDetails key={entity.id} entity={entity} />;
  return data ? (
    <SettingsPage title={t("legalEntities.details.notFound")} steps={steps}>
      <EmptyState scene="office" title={t("legalEntities.details.notFound")} description={t("places.notFoundText")} />
    </SettingsPage>
  ) : (
    <SettingsPage title="" steps={steps}>
      <SettingsSheetSkeleton sections={[4, 3, 2]} />
    </SettingsPage>
  );
}

const LegalEntityDetails: React.FC<{ entity: LegalEntity }> = ({ entity }) => {
  const t = useTranslations("structure.legalEntities");
  const tPlaces = useTranslations("structure.places");
  const tCommon = useTranslations("common");
  const language = useDisplayLanguage();
  const formatDate = useDateFormatter();
  const id = React.useId();
  const { access } = useAccess();
  const canEdit = canAccess({ access, resource: "ORG.LEGAL_ENTITY", action: "EDIT" }) && !entity.archived;
  const templates = useDocumentTemplates(canEdit);

  const update = useUpdateLegalEntityAction();
  const archive = useArchiveLegalEntityAction();
  const restore = useRestoreLegalEntityAction();
  const remove = useDeleteLegalEntityAction();
  const draft = usePlaceDraft(valuesOf(entity), entity.version);
  const { values, change } = draft;
  const [tried, setTried] = React.useState(false);
  const guard = useUnsavedChangesGuard(draft.dirty);

  const refused = update.data?.status === ActionStatus.ERROR ? update.data : null;
  const errors = refused?.fieldErrors ?? {};
  const nameError = tried && !values.name.trim() ? t("validation.nameRequired") : errors.name;

  const save = async (): Promise<boolean> => {
    setTried(true);
    if (!values.name.trim()) return false;
    if (!draft.dirty) return true;
    const { signer, templateId, registeredOn, name, ...rest } = values;
    try {
      const result = await update.mutateAsync({
        id: entity.id,
        ...rest,
        name: name.trim(),
        ...(registeredOn ? { registeredOn } : { clearRegisteredOn: true }),
        ...(signer ? { defaultSignerUserId: signer.id } : { clearDefaultSigner: true }),
        ...(templateId ? { defaultTemplateId: templateId } : { clearDefaultTemplate: true }),
        version: draft.version,
      });
      if (result.status !== ActionStatus.SUCCESS) return false;
      draft.clear();
      setTried(false);
      return true;
    } catch {
      return false;
    }
  };

  // The one already chosen stays readable for somebody who may not list templates, and after it is switched off.
  const templateOptions = (templates.data ?? [])
    .filter((one) => one.isActive || one.id === entity.defaultTemplateId)
    .map((one) => ({ value: one.id, label: one.name }));
  if (entity.defaultTemplateId && !templateOptions.some((one) => one.value === entity.defaultTemplateId)) {
    templateOptions.push({ value: entity.defaultTemplateId, label: entity.defaultTemplateName ?? "" });
  }

  return (
    <>
      <PlacePage
        kind="legalEntities"
        place={entity}
        archive={archive}
        restore={restore}
        remove={remove}
        archiveDialog={(props) => <ArchiveLegalEntityModal {...props} entity={entity} />}
        deleteDialog={(props) => <DeleteLegalEntity {...props} entity={entity} />}
      >
        <SettingsSheet>
          <SettingsSection icon={BankIcon} title={tPlaces("general")}>
            {canEdit ? (
              <>
                <SettingsField label={tCommon("fields.name")} htmlFor={`${id}-name`} error={nameError}>
                  <Input
                    id={`${id}-name`}
                    value={values.name}
                    maxLength={200}
                    onChange={(event) => change({ name: event.target.value })}
                    aria-invalid={Boolean(nameError) || undefined}
                    disabled={update.isPending}
                  />
                </SettingsField>
                <RegistrationFields value={values} onChange={change} errors={errors} disabled={update.isPending} />
              </>
            ) : (
              <>
                <SettingsValue label={tCommon("fields.name")} value={entity.name} />
                <SettingsValue label={t("registrationNumber")} value={entity.registrationNumber} />
                <SettingsValue label={t("taxId")} value={entity.taxId} />
                <SettingsValue label={t("registeredOn")} value={entity.registeredOn && formatDate(entity.registeredOn)} />
              </>
            )}
          </SettingsSection>

          <SettingsSection icon={Location01Icon} title={tPlaces("address")}>
            {canEdit ? (
              <AddressFields value={values} onChange={change} errors={errors} disabled={update.isPending} />
            ) : (
              <SettingsValue
                label={tPlaces("address")}
                value={addressLine(entity, entity.country ? countryName(entity.country, language) : undefined)}
              />
            )}
          </SettingsSection>

          <SettingsSection icon={SignatureIcon} title={t("contracts.title")}>
            {canEdit ? (
              <>
                <SettingsField
                  label={t("contracts.signer")}
                  htmlFor={`${id}-signer`}
                  hint={t("contracts.signerHint", { name: entity.name })}
                  error={errors.defaultSignerUserId}
                >
                  <UserPickerField
                    id={`${id}-signer`}
                    value={values.signer}
                    onChange={(person) => change({ signer: person })}
                    disabled={update.isPending}
                  />
                </SettingsField>
                <SettingsField
                  label={t("contracts.template")}
                  htmlFor={`${id}-template`}
                  hint={t("contracts.templateHint", { name: entity.name })}
                  error={errors.defaultTemplateId}
                >
                  <SearchableSelect
                    id={`${id}-template`}
                    options={templateOptions}
                    value={values.templateId}
                    onChange={(templateId) => change({ templateId })}
                    placeholder={t("contracts.templatePlaceholder")}
                    findLabel={t("contracts.findTemplate")}
                    disabled={update.isPending}
                  />
                </SettingsField>
              </>
            ) : (
              <>
                <SettingsValue label={t("contracts.signer")} value={entity.defaultSigner && displayName(entity.defaultSigner)} />
                <SettingsValue label={t("contracts.template")} value={entity.defaultTemplateName} />
              </>
            )}
          </SettingsSection>

          {canEdit && (
            <SettingsSaveRow
              dirty={draft.dirty}
              saving={update.isPending}
              error={draft.dirty ? (refused?.errorMessage ?? (update.error ? messageForError(update.error) : null)) : null}
              onSave={() => void save()}
            />
          )}
        </SettingsSheet>
      </PlacePage>

      <ConfirmCancelModal
        isOpen={guard.pendingHref !== null}
        onCancelAction={guard.stay}
        onConfirmAction={guard.leave}
        onSaveAction={save}
        changedName={entity.name}
      />
    </>
  );
};

const DeleteLegalEntity: React.FC<PlaceDialogProps & { entity: LegalEntity }> = ({ entity, ...props }) => {
  const impact = useDetachedPeopleImpact("legal-entities", entity.id, props.isOpen);
  return (
    <DeleteLegalEntityModal
      {...props}
      entity={entity}
      impact={impact.data}
      impactLoading={impact.isLoading}
      impactError={impact.isError}
    />
  );
};
