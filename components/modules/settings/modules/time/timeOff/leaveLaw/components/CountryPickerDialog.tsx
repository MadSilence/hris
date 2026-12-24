"use client";

import { useState, type FC, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { NodRing } from "@/components/desact/nod";
import { ErrorState } from "@/components/feedback/ErrorState";
import { useDisplayLanguage } from "@/lib/date";
import { countryName } from "@/models/attribute/managedCatalogs";
import { useLeaveLawCountries } from "../hooks";
import { CountrySet } from "./CountrySet";
import { CountryTiles } from "./CountryTiles";
import { LawFlag } from "./LawFlag";

type Props = {
  title: string;
  /** The country whose policies the company has already. */
  nextTo?: string;
  /** A way back to where the window was opened from. */
  onBack?: () => void;
  /** Above the countries: the switch to noddo's own templates. */
  head?: ReactNode;
  /** Shown in place of the countries. */
  instead?: ReactNode;
  onClose: () => void;
};

/** Picking a country, then which of its policies to add. Mounted while open. */
export const CountryPickerDialog: FC<Props> = ({ title, nextTo, onBack, head, instead, onClose }) => {
  const t = useTranslations("timeOff.law");
  const tCommon = useTranslations("common");
  const language = useDisplayLanguage();
  const { data, error, refetch } = useLeaveLawCountries(true);
  const [picked, setPicked] = useState<string | null>(null);
  const country = instead ? undefined : data?.find((one) => one.countryCode === picked);
  const back = country ? () => setPicked(null) : onBack;

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent
        aria-describedby={undefined}
        className={country
          ? "grid max-h-[calc(100vh-4rem)] grid-rows-[auto_minmax(0,1fr)] sm:max-w-[720px]"
          : "max-h-[calc(100vh-4rem)] overflow-y-auto sm:max-w-[980px]"}
      >
        <div className="flex flex-col gap-2 pr-8">
          <div className="flex items-center gap-2.5">
            {back ? (
              <Button type="button" variant="ghost" size="icon-sm" aria-label={tCommon("actions.back")} onClick={back} className="-ml-1.5 text-secondary">
                <Icon icon={ArrowLeft01Icon} size="sm" />
              </Button>
            ) : null}
            {country ? <LawFlag countryCode={country.countryCode} size="md" /> : null}
            <DialogTitle>{country ? countryName(country.countryCode, language) : title}</DialogTitle>
          </div>
          {country ? (
            <p className="text-hint text-tertiary">{t("set.hint")}</p>
          ) : null}
        </div>
        {country ? (
          <CountrySet key={country.countryCode} country={country} onDone={onClose} onCancel={onClose} />
        ) : (
          <div className="flex flex-col gap-5">
            {head}
            {instead ?? (error && !data ? (
              <ErrorState compact error={error} onRetry={() => void refetch()} />
            ) : !data ? (
              <div className="flex h-40 items-center justify-center"><NodRing size="md" /></div>
            ) : (
              <>
                <CountryTiles countries={data} onPick={setPicked} />
                <p className="text-hint text-tertiary">
                  {nextTo ? t("countries.hintNext", { country: countryName(nextTo, language) }) : t("countries.hint")}
                </p>
              </>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
