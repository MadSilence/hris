"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ActionStatus } from "@/components/models/ActionStatus";
import { AddLegalEntityDialog } from "@/components/modules/settings/modules/legalEntity/components/modals/AddLegalEntityDialog";
import { useRestoreLegalEntityAction } from "@/components/modules/settings/modules/legalEntity/hooks/useArchiveLegalEntityAction";
import { useLegalEntity } from "@/components/modules/settings/modules/legalEntity/hooks/useLegalEntity";
import { addressLine, PLACES, PlacesList } from "@/components/modules/settings/modules/places";
import { SettingsCell } from "@/components/modules/settings/shared/SettingsSheet";
import { useDisplayLanguage } from "@/lib/date";
import { countryName } from "@/models/attribute/managedCatalogs";

/** Settings › Legal entities. */
export default function LegalEntityContainer() {
  const t = useTranslations("structure.legalEntities");
  const tPlaces = useTranslations("structure.places");
  const tCommon = useTranslations("common");
  const language = useDisplayLanguage();
  const router = useRouter();
  const { data, error, refetch } = useLegalEntity();
  const restore = useRestoreLegalEntityAction();
  const [adding, setAdding] = React.useState(false);

  return (
    <PlacesList
      kind="legalEntities"
      rows={data}
      restore={restore}
      error={error}
      onRetry={() => void refetch()}
      columns={[
        { label: tCommon("fields.name"), width: "minmax(0,1.4fr)" },
        { label: tPlaces("country"), width: "minmax(0,1fr)" },
        { label: t("registrationNumber"), width: "minmax(0,1fr)" },
        { label: t("taxId"), width: "minmax(0,1.1fr)" },
        { label: tPlaces("people"), width: "80px" },
      ]}
      searched={(entity) => [
        entity.country && countryName(entity.country, language), addressLine(entity), entity.registrationNumber, entity.taxId,
      ]}
      cells={(entity) => (
        <>
          <SettingsCell>{entity.country && countryName(entity.country, language)}</SettingsCell>
          <SettingsCell quiet>{entity.registrationNumber}</SettingsCell>
          <SettingsCell quiet>{entity.taxId}</SettingsCell>
          <SettingsCell>{entity.assignedUsersCount}</SettingsCell>
        </>
      )}
      onAdd={() => setAdding(true)}
    >
      {adding && (
        <AddLegalEntityDialog
          onClose={() => setAdding(false)}
          onAdded={(result) => {
            if (result.status === ActionStatus.SUCCESS && result.data) router.push(`${PLACES.legalEntities.href}/${result.data.id}`);
          }}
        />
      )}
    </PlacesList>
  );
}
