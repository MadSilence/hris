"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Input } from "@/components/desact/input";
import { FormError } from "@/components/feedback/FormError";
import { SettingsField } from "@/components/modules/settings/shared/SettingsSheet";
import { ConfirmCancelModal, submitFormIn } from "@/components/ui/ConfirmCancelModal";
import { AddressFields } from "./AddressFields";
import { NO_ADDRESS, type AddressValues } from "./address";

type Own = Record<string, string>;
type Props<O extends Own> = {
  title: string;
  nameRequired: string;
  /** The kind's own fields, blank, and how they are drawn between the name and the address. */
  blank: O;
  fields: (value: O, onChange: (part: Partial<O>) => void, errors: Record<string, string>) => React.ReactNode;
  saving: boolean;
  error: string | null;
  fieldErrors?: Record<string, string> | null;
  onAdd: (values: { name: string } & O & AddressValues) => void;
  onClose: () => void;
};

/** Add office, Add legal entity. Mounted while open: only the name is asked for, the rest can wait. */
export function AddPlaceDialog<O extends Own>({
  title, nameRequired, blank, fields, saving, error, fieldErrors, onAdd, onClose,
}: Props<O>) {
  const tCommon = useTranslations("common");
  const id = React.useId();
  const form = React.useRef<HTMLDivElement>(null);
  const [name, setName] = React.useState("");
  const [own, setOwn] = React.useState(blank);
  const [address, setAddress] = React.useState(NO_ADDRESS);
  const [tried, setTried] = React.useState(false);
  const [leaving, setLeaving] = React.useState(false);
  const dirty = [name, ...Object.values(own), ...Object.values(address)].some((value) => value.trim() !== "");
  const errors = fieldErrors ?? {};
  const nameError = tried && !name.trim() ? nameRequired : errors.name;

  const close = () => {
    if (saving) return;
    if (dirty) setLeaving(true);
    else onClose();
  };
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setTried(true);
    if (name.trim() && !saving) onAdd({ ...own, ...address, name: name.trim() });
  };

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && close()}>
        <DialogContent ref={form} size="lg" className="overflow-hidden p-0" aria-describedby={undefined}>
          <form onSubmit={submit} noValidate className="flex min-h-0 flex-col">
            <DialogHeader className="px-6 pt-6 pb-2">
              <DialogTitle>{title}</DialogTitle>
            </DialogHeader>
            <div className="flex min-h-0 flex-col gap-4 overflow-y-auto px-6 py-4">
              <SettingsField label={tCommon("fields.name")} htmlFor={`${id}-name`} error={nameError} required>
                <Input
                  id={`${id}-name`}
                  value={name}
                  maxLength={255}
                  onChange={(event) => setName(event.target.value)}
                  aria-required
                  aria-invalid={Boolean(nameError) || undefined}
                  disabled={saving}
                  autoFocus
                />
              </SettingsField>
              {fields(own, (part) => setOwn((before) => ({ ...before, ...part })), errors)}
              <AddressFields
                value={address}
                onChange={(part) => setAddress((before) => ({ ...before, ...part }))}
                errors={errors}
                disabled={saving}
              />
            </div>
            <FormError message={error} className="mx-6 mb-4" />
            <DialogFooter className="border-t border-divider px-6 py-4">
              <DialogCancel type="button" variant="secondary" disabled={saving} onClick={close}>
                {tCommon("actions.cancel")}
              </DialogCancel>
              <Button type="submit" loading={saving}>{title}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmCancelModal
        isOpen={leaving}
        onSaveAction={() => submitFormIn(form)}
        onCancelAction={() => setLeaving(false)}
        changes={[name, ...Object.values(own), ...Object.values(address)].filter((value) => value.trim()).length}
        onConfirmAction={onClose}
      />
    </>
  );
}
