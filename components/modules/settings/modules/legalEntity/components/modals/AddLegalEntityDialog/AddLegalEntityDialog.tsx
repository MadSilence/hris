"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { CreateLegalEntityActionOutput } from "@/components/modules/settings/modules/legalEntity/actions/createLegalEntityAction";
import { RegistrationFields } from "@/components/modules/settings/modules/legalEntity/components/RegistrationFields";
import { useCreateLegalEntityAction } from "@/components/modules/settings/modules/legalEntity/hooks/useCreateLegalEntityAction";
import { AddPlaceDialog } from "@/components/modules/settings/modules/places";
import { messageForError } from "@/lib/errors/errorMessages";

const BLANK = { registrationNumber: "", taxId: "", registeredOn: "" };

export const AddLegalEntityDialog: React.FC<{
  onAdded: (result: CreateLegalEntityActionOutput) => void;
  onClose: () => void;
}> = ({ onAdded, onClose }) => {
  const t = useTranslations("structure.legalEntities");
  const create = useCreateLegalEntityAction();
  const refused = create.data?.status === ActionStatus.ERROR ? create.data : null;
  return (
    <AddPlaceDialog
      title={t("list.add")}
      nameRequired={t("validation.nameRequired")}
      blank={BLANK}
      fields={(value, onChange, errors) => <RegistrationFields value={value} onChange={onChange} errors={errors} />}
      saving={create.isPending}
      error={refused?.errorMessage ?? (create.error ? messageForError(create.error) : null)}
      fieldErrors={refused?.fieldErrors}
      onAdd={({ registeredOn, ...values }) =>
        create.mutate({ ...values, registeredOn: registeredOn || undefined }, { onSuccess: onAdded })
      }
      onClose={onClose}
    />
  );
};
