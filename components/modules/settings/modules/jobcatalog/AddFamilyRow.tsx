"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Folder01Icon } from "@hugeicons/core-free-icons";
import { FieldError } from "@/components/desact/field-error";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { messageForError } from "@/lib/errors/errorMessages";
import { useCreateJobFamily } from "./hooks/useJobCatalog";

/** A new family at the end of the list, ready to be named. */
export const AddFamilyRow: React.FC<{ onAdded: (id: string) => void; onClose: () => void }> = ({ onAdded, onClose }) => {
  const t = useTranslations("structure.jobCatalog.list");
  const create = useCreateJobFamily();
  const [name, setName] = React.useState("");

  const add = async () => {
    if (!name.trim() || create.isPending) return;
    try {
      onAdded((await create.mutateAsync(name.trim())).id);
    } catch {
      // Said under the field.
    }
  };

  return (
    <>
      <div role="row" className="flex min-h-[65px] items-center gap-2.5 border-t border-divider px-[34px]">
        <Icon icon={Folder01Icon} size="sm" className="size-[18px] shrink-0 text-accent-text" />
        <span role="cell" className="w-[300px]">
          <Input
            autoFocus
            ref={(field) => field?.scrollIntoView?.({ block: "nearest" })}
            value={name}
            maxLength={255}
            aria-label={t("familyName")}
            aria-invalid={create.isError || undefined}
            readOnly={create.isPending}
            onChange={(event) => { setName(event.target.value); create.reset(); }}
            onKeyDown={(event) => {
              if (event.key === "Enter") { event.preventDefault(); void add(); }
              if (event.key === "Escape") onClose();
            }}
            onBlur={() => { if (!name.trim()) onClose(); }}
          />
        </span>
      </div>
      <div className="border-t border-divider px-[34px] py-3.5 text-label font-normal text-secondary">
        {create.error ? <FieldError className="mt-0">{messageForError(create.error)}</FieldError> : t("familyHint")}
      </div>
    </>
  );
};
