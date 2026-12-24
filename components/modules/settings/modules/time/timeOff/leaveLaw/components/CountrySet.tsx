"use client";

import { useState, type FC } from "react";
import { useTranslations } from "next-intl";
import type { LeaveLawCountryDTO } from "@/api/modules/timeOff/leaveLaw/dto";
import { Button } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import { DialogCancel, DialogFooter } from "@/components/desact/dialog";
import { FormError } from "@/components/feedback/FormError";
import { messageForError } from "@/lib/errors/errorMessages";
import { showSuccess } from "@/lib/errors/errorToast";
import { useAddLeaveLawPolicies } from "../hooks";
import { LawFlag } from "./LawFlag";

/** One country's ready policies: all picked but those the company has. Adding makes drafts. */
export const CountrySet: FC<{ country: LeaveLawCountryDTO; onDone: () => void; onCancel: () => void }> = ({ country, onDone, onCancel }) => {
  const t = useTranslations("timeOff.law.set");
  const tCategory = useTranslations("timeOff.law.category");
  const tCommon = useTranslations("common");
  const add = useAddLeaveLawPolicies();
  const free = country.policies.filter((one) => !one.added).map((one) => one.key);
  const [picked, setPicked] = useState<string[]>(free);
  const [error, setError] = useState<string | null>(null);
  const all = free.length > 0 && picked.length === free.length;

  const submit = async () => {
    setError(null);
    try {
      await add.mutateAsync({ countryCode: country.countryCode, keys: picked });
      showSuccess(t("done", { count: picked.length }));
      onDone();
    } catch (failure) {
      setError(messageForError(failure));
    }
  };

  return (
    <form noValidate className="flex min-h-0 flex-col gap-5" onSubmit={(event) => { event.preventDefault(); void submit(); }}>
      <div className="min-h-0 overflow-y-auto">
        <label className="flex min-h-11 cursor-pointer items-center gap-3.5 border-b border-divider text-body font-semibold text-primary">
          <Checkbox
            checked={all ? true : picked.length > 0 ? "indeterminate" : false}
            disabled={free.length === 0}
            onCheckedChange={() => setPicked(all ? [] : free)}
          />
          {t("all", { count: country.policies.length })}
        </label>
        <ul>
          {country.policies.map((policy) => (
            <li key={policy.key} className="border-b border-divider">
              <label className={policy.added ? "flex min-h-14 items-center gap-3.5 py-2" : "flex min-h-14 cursor-pointer items-center gap-3.5 py-2"}>
                <Checkbox
                  aria-label={policy.name}
                  checked={policy.added || picked.includes(policy.key)}
                  disabled={policy.added}
                  onCheckedChange={(on) => setPicked((now) => on === true ? [...now, policy.key] : now.filter((key) => key !== policy.key))}
                />
                <LawFlag countryCode={country.countryCode} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-body font-medium text-primary">{policy.name}</span>
                  <span className="text-label font-normal text-tertiary">{policy.ownChoice ? t("ownChoice", { line: policy.line }) : policy.line}</span>
                </span>
                <span className="shrink-0 text-label font-normal text-tertiary">{policy.added ? t("added") : tCategory(policy.category)}</span>
              </label>
            </li>
          ))}
        </ul>
      </div>
      <FormError message={error} />
      <DialogFooter>
        <DialogCancel type="button" variant="secondary" onClick={onCancel}>{tCommon("actions.cancel")}</DialogCancel>
        <Button type="submit" loading={add.isPending} disabled={picked.length === 0}>{t("add", { count: picked.length })}</Button>
      </DialogFooter>
    </form>
  );
};
