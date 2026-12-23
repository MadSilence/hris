"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ActionStatus } from "@/components/models/ActionStatus";
import { AddOfficeDialog } from "@/components/modules/settings/modules/office/components/modals/AddOfficeDialog";
import { HeadquartersMark } from "@/components/modules/settings/modules/office/components/HeadquartersMark";
import { useRestoreOfficeAction } from "@/components/modules/settings/modules/office/hooks/useArchiveOfficeAction";
import { useOffice } from "@/components/modules/settings/modules/office/hooks/useOffice";
import { addressLine, PLACES, PlacesList } from "@/components/modules/settings/modules/places";
import { SettingsCell } from "@/components/modules/settings/shared/SettingsSheet";
import { useDisplayLanguage } from "@/lib/date";
import { countryName } from "@/models/attribute/managedCatalogs";

/** Settings › Offices: the headquarters first, as the server sorts them. */
export default function OfficeContainer() {
  const t = useTranslations("structure.places");
  const tCommon = useTranslations("common");
  const language = useDisplayLanguage();
  const router = useRouter();
  const { data, error, refetch } = useOffice();
  const restore = useRestoreOfficeAction();
  const [adding, setAdding] = React.useState(false);

  return (
    <PlacesList
      kind="offices"
      rows={data}
      restore={restore}
      error={error}
      onRetry={() => void refetch()}
      columns={[
        { label: tCommon("fields.name"), width: "minmax(0,1.4fr)" },
        { label: t("country"), width: "minmax(0,1fr)" },
        { label: t("address"), width: "minmax(0,1.6fr)" },
        { label: t("people"), width: "80px" },
      ]}
      mark={(office) => office.headquarters && <HeadquartersMark size="sm" />}
      searched={(office) => [office.country && countryName(office.country, language), addressLine(office), office.email, office.phone]}
      cells={(office) => (
        <>
          <SettingsCell>{office.country && countryName(office.country, language)}</SettingsCell>
          <SettingsCell quiet>{addressLine(office)}</SettingsCell>
          <SettingsCell>{office.assignedUsersCount}</SettingsCell>
        </>
      )}
      onAdd={() => setAdding(true)}
    >
      {adding && (
        <AddOfficeDialog
          onClose={() => setAdding(false)}
          onAdded={(result) => {
            if (result.status === ActionStatus.SUCCESS && result.data) router.push(`${PLACES.offices.href}/${result.data.id}`);
          }}
        />
      )}
    </PlacesList>
  );
}
