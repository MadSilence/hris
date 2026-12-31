"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

import { Input } from "@/components/desact/input";
import { FieldError } from "@/components/desact/field-error";
import { RequiredLabel } from "@/components/ui/RequiredLabel";
import { ApiError } from "@/components/clients/exceptions";
import { COMPANY_NAME_MAX_LENGTH, companyAddressFrom } from "@/lib/companyAddress";
import { errorCodes } from "@/lib/errors/codes";
import { messageForError } from "@/lib/errors/errorMessages";

type Errors = { name?: string; address?: string };

/** The company's name and the address made from it, which follows the name until the person writes their own. */
export const useCompanyFields = () => {
  const t = useTranslations("auth");
  const [name, setName] = React.useState("");
  const [typed, setTyped] = React.useState<string | null>(null);
  const [errors, setErrors] = React.useState<Errors>({});
  const address = typed ?? companyAddressFrom(name);

  return {
    name,
    address,
    errors,
    setName: (value: string) => {
      setName(value);
      setErrors(typed === null ? {} : (x) => ({ ...x, name: undefined }));
    },
    setAddress: (value: string) => {
      setTyped(value);
      setErrors((x) => ({ ...x, address: undefined }));
    },
    /** Shows what was typed as the address it makes; an emptied field follows the name again. */
    settleAddress: () => setTyped((value) => (value ? companyAddressFrom(value) || value : null)),
    /** What to send, or null with the reason under its field. */
    read: (): { companyName: string; subdomain: string } | null => {
      const companyName = name.trim();
      const subdomain = companyAddressFrom(address);
      const next: Errors = {};
      if (!companyName) next.name = t("registration.companyRequired");
      if (!subdomain && (companyName || address)) {
        next.address = address ? t("registration.addressInvalid") : t("registration.addressRequired");
      }
      setErrors(next);
      if (next.name || next.address) return null;
      if (typed !== null) setTyped(subdomain);
      return { companyName, subdomain };
    },
    /** Puts the server's refusal under its field; false when it is about neither. */
    refuse: (error: unknown): boolean => {
      if (!(error instanceof ApiError)) return false;
      const { COMPANY_ADDRESS_TAKEN, COMPANY_ADDRESS_INVALID, COMPANY_NAME_INVALID, COMPANY_NAME_MISSING, COMPANY_NAME_WEB_ADDRESS } = errorCodes.company;
      if (error.code === COMPANY_ADDRESS_TAKEN || error.code === COMPANY_ADDRESS_INVALID) {
        setErrors({ address: messageForError(error) });
        return true;
      }
      if (error.code === COMPANY_NAME_INVALID || error.code === COMPANY_NAME_MISSING || error.code === COMPANY_NAME_WEB_ADDRESS) {
        setErrors({ name: messageForError(error) });
        return true;
      }
      return false;
    },
  };
};

export function CompanyFields({ company, rootDomain }: { company: ReturnType<typeof useCompanyFields>; rootDomain: string }) {
  const t = useTranslations("auth");
  const { errors } = company;
  return (
    <>
      <div className="flex flex-col gap-2">
        <RequiredLabel htmlFor="trial-companyName" required>{t("registration.companyName")}</RequiredLabel>
        <Input id="trial-companyName" autoComplete="organization" maxLength={COMPANY_NAME_MAX_LENGTH} value={company.name}
               onChange={(e) => company.setName(e.currentTarget.value)} aria-invalid={Boolean(errors.name)} className="h-11" />
        <FieldError>{errors.name}</FieldError>
      </div>
      <div className="flex flex-col gap-2">
        <RequiredLabel htmlFor="trial-companyAddress" required>{t("root.address")}</RequiredLabel>
        <div className="auth-address" data-invalid={Boolean(errors.address)}>
          <Input id="trial-companyAddress" autoComplete="off" autoCapitalize="none" spellCheck={false} value={company.address}
                 onChange={(e) => company.setAddress(e.currentTarget.value)} onBlur={company.settleAddress}
                 aria-invalid={Boolean(errors.address)} aria-describedby="trial-companyAddress-suffix" />
          <span id="trial-companyAddress-suffix" className="auth-address-suffix">.{rootDomain}</span>
        </div>
        <FieldError>{errors.address}</FieldError>
      </div>
    </>
  );
}
