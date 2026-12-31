"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { BankIcon, Location01Icon, SignatureIcon } from "@hugeicons/core-free-icons";
import { useAccess } from "@/components/auth/useAccess";
import { Input } from "@/components/desact/input";
import { RegistrationFields } from "@/components/modules/settings/modules/legalEntity/components/RegistrationFields";
import { useLegalEntity } from "@/components/modules/settings/modules/legalEntity/hooks/useLegalEntity";
import { useUpdateLegalEntityAction } from "@/components/modules/settings/modules/legalEntity/hooks/useUpdateLegalEntityAction";
import {
  AddressFields,
  addressLine,
  addressValues,
  PlacePage,
  PLACES,
  useUnitForm,
} from "@/components/modules/settings/modules/places";
import {
  SavedElsewhere,
  SettingsField,
  SettingsLoadError,
  SettingsNotFound,
  SettingsPage,
  SettingsSaveRow,
  SettingsSection,
  SettingsSheet,
  SettingsSheetSkeleton,
  SettingsValue,
} from "@/components/ui/SettingsSheet";
import { UserPickerField } from "@/components/ui/UserPickerField/UserPickerField";
import { useDocumentTemplates } from "@/components/modules/settings/modules/documentTemplates/hooks";
import { isTemplateInUse } from "@/models/documentTemplates";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { useDateFormatter, useDisplayLanguage } from "@/lib/date";
import { unwrapAction } from "@/lib/errors/unwrapAction";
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
  if (error && !data) return <SettingsLoadError error={error} onRetry={() => void refetch()} />;

  const steps = [{ label: t("places.title"), href: PLACES.legalEntities.href }];
  const entity = data?.find((one) => one.id === legalEntityId);
  if (entity) return <LegalEntityDetails key={entity.id} entity={entity} />;
  return data ? (
    <SettingsNotFound scene="office" title={t("legalEntities.details.notFound")} steps={steps} openLabel={t("legalEntities.details.openAll")} />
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
  const templates = useDocumentTemplates(false, canEdit);

  const update = useUpdateLegalEntityAction();
  const form = useUnitForm({
    stored: valuesOf(entity),
    version: entity.version,
    nameRequired: t("validation.nameRequired"),
    send: async ({ values: { signer, templateId, registeredOn, ...rest }, version }) =>
      unwrapAction(await update.mutateAsync({
        id: entity.id,
        ...rest,
        ...(registeredOn ? { registeredOn } : { clearRegisteredOn: true }),
        ...(signer ? { defaultSignerUserId: signer.id } : { clearDefaultSigner: true }),
        ...(templateId ? { defaultTemplateId: templateId } : { clearDefaultTemplate: true }),
        version,
      })),
  });
  const { values, change, errors, saving } = form;
  const nameError = form.nameError ?? errors.name;

  // The one already chosen stays readable for somebody who may not list templates, and after it is switched off.
  const templateOptions = (templates.data ?? [])
    .filter((one) => isTemplateInUse(one) || one.id === entity.defaultTemplateId)
    .map((one) => ({ value: one.id, label: one.name }));
  if (entity.defaultTemplateId && !templateOptions.some((one) => one.value === entity.defaultTemplateId)) {
    templateOptions.push({ value: entity.defaultTemplateId, label: entity.defaultTemplateName ?? "" });
  }

  return (
    <>
      <PlacePage
        kind="legalEntities"
        place={entity}
      >
        {form.savedElsewhere && <SavedElsewhere />}
        <SettingsSheet>
          <SettingsSection icon={BankIcon} title={tPlaces("general")}>
            {canEdit ? (
              <>
                <SettingsField label={tCommon("fields.name")} required htmlFor={`${id}-name`} error={nameError}>
                  <Input
                    id={`${id}-name`}
                    value={values.name}
                    maxLength={255}
                    onChange={(event) => change({ name: event.target.value })}
                    aria-invalid={Boolean(nameError) || undefined}
                    disabled={saving}
                  />
                </SettingsField>
                <RegistrationFields value={values} onChange={change} errors={errors} disabled={saving} />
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
              <AddressFields value={values} onChange={change} errors={errors} disabled={saving} />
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
                  required={false}
                  htmlFor={`${id}-signer`}
                  hint={t("contracts.signerHint", { name: entity.name })}
                  error={errors.defaultSignerUserId}
                >
                  <UserPickerField
                    id={`${id}-signer`}
                    value={values.signer}
                    onChange={(person) => change({ signer: person })}
                    disabled={saving}
                  />
                </SettingsField>
                <SettingsField
                  label={t("contracts.template")}
                  required={false}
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
                    disabled={saving}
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
            <SettingsSaveRow {...form.saveRow} />
          )}
        </SettingsSheet>
      </PlacePage>

      <ConfirmCancelModal {...form.leaving} />
    </>
  );
};
