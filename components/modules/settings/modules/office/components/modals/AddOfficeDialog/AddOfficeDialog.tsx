"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/desact/input";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { CreateOfficeActionOutput } from "@/components/modules/settings/modules/office/actions/createOfficeAction";
import { useCreateOfficeAction } from "@/components/modules/settings/modules/office/hooks/useCreateOfficeAction";
import { AddPlaceDialog } from "@/components/modules/settings/modules/places";
import { SettingsField } from "@/components/ui/SettingsSheet";
import { messageForError } from "@/lib/errors/errorMessages";

const BLANK = { email: "", phone: "" };

export const AddOfficeDialog: React.FC<{
  onAdded: (result: CreateOfficeActionOutput) => void;
  onClose: () => void;
}> = ({ onAdded, onClose }) => {
  const t = useTranslations("structure.offices");
  const tCommon = useTranslations("common");
  const id = React.useId();
  const create = useCreateOfficeAction();
  const refused = create.data?.status === ActionStatus.ERROR ? create.data : null;
  return (
    <AddPlaceDialog
      title={t("list.add")}
      nameRequired={t("create.nameRequired")}
      blank={BLANK}
      fields={(value, onChange, errors) => (
        <div className="grid gap-4 sm:grid-cols-2">
          <SettingsField label={tCommon("fields.email")} required={false} htmlFor={`${id}-email`} error={errors.email}>
            <Input
              id={`${id}-email`}
              type="email"
              value={value.email}
              onChange={(event) => onChange({ email: event.target.value })}
              aria-invalid={Boolean(errors.email) || undefined}
            />
          </SettingsField>
          <SettingsField label={t("phone")} required={false} htmlFor={`${id}-phone`} error={errors.phone}>
            <Input
              id={`${id}-phone`}
              type="tel"
              value={value.phone}
              onChange={(event) => onChange({ phone: event.target.value })}
              aria-invalid={Boolean(errors.phone) || undefined}
            />
          </SettingsField>
        </div>
      )}
      saving={create.isPending}
      error={refused?.errorMessage ?? (create.error ? messageForError(create.error) : null)}
      fieldErrors={refused?.fieldErrors}
      onAdd={(values) => create.mutate(values, { onSuccess: onAdded })}
      onClose={onClose}
    />
  );
};
