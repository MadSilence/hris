"use client";

import type { FC, ReactNode } from "react";
import { useTranslations } from "next-intl";
import { CalendarAdd01Icon, Location01Icon, UserIcon, UserMultiple02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { FieldError } from "@/components/desact/field-error";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { ErrorState } from "@/components/feedback/ErrorState";
import { useHolidayWayPreview } from "@/components/modules/publicHolidays/data";
import { useDisplayLocale } from "@/lib/date";
import type { SaveHolidayWay } from "@/models/publicHolidays/holidayCalendars";

const Effect: FC<{ icon: IconSvgElement; children: ReactNode }> = ({ icon, children }) => (
  <li className="flex items-start gap-3 text-body text-secondary">
    <Icon icon={icon} className="mt-px size-[18px] text-tertiary" />
    <span className="min-w-0">{children}</span>
  </li>
);

const bold = (words: ReactNode) => <b className="font-medium text-primary">{words}</b>;

/** Asks before the company's way changes: who and what it touches. */
export const SwitchWayDialog: FC<{
  request: SaveHolidayWay;
  saving: boolean;
  error: string | null;
  onSwitch: () => void;
  onClose: () => void;
}> = ({ request, saving, error, onSwitch, onClose }) => {
  const t = useTranslations("holidays.way");
  const tCommon = useTranslations("common");
  const locale = useDisplayLocale();
  const { data, error: failed, refetch } = useHolidayWayPreview(request);
  const readsAddresses = request.way === "BY_COUNTRY" || request.lines.some((line) => line.choice.kind === "COUNTRY_THEY_LIVE_IN");
  const close = () => {
    if (!saving) onClose();
  };

  return (
    <Dialog open onOpenChange={(next) => !next && close()}>
      <DialogContent frame="simple" className="sm:max-w-(--dialog-md)">
        <DialogHeader>
          <DialogTitle>{t("switch.title", { way: t(`cards.${request.way}.title`) })}</DialogTitle>
          <DialogDescription className="sr-only">{t(`cards.${request.way}.text`)}</DialogDescription>
        </DialogHeader>
        {data ? (
          <ul className="mt-4 flex flex-col gap-3">
            <Effect icon={UserMultiple02Icon}>{t.rich("switch.changing", { n: data.changing, b: bold })}</Effect>
            {data.addedCalendars.length > 0 && (
              <Effect icon={CalendarAdd01Icon}>
                {t.rich("switch.added", {
                  n: data.addedCalendars.length,
                  names: new Intl.ListFormat(locale, { type: "unit", style: "short" }).format(data.addedCalendars),
                  b: bold,
                })}
              </Effect>
            )}
            {data.pickedByHand > 0 && (
              <Effect icon={UserIcon}>{t.rich("switch.byHand", { n: data.pickedByHand, b: bold })}</Effect>
            )}
            {readsAddresses && data.withoutAddress > 0 && (
              <Effect icon={Location01Icon}>
                {data.companyCalendarName
                  ? t.rich("switch.noAddress", { n: data.withoutAddress, calendar: data.companyCalendarName, b: bold })
                  : t.rich("switch.noAddressNoCalendar", { n: data.withoutAddress, b: bold })}
              </Effect>
            )}
          </ul>
        ) : failed ? (
          <ErrorState compact error={failed} onRetry={() => void refetch()} />
        ) : (
          <div role="status" aria-label={tCommon("states.loadingShort")} className="mt-4 flex flex-col gap-3">
            {[0, 1, 2].map((line) => (
              <span key={line} className="shimmer block h-5 w-4/5 rounded-control bg-mist" />
            ))}
          </div>
        )}
        {error && !saving && <FieldError className="mt-4">{error}</FieldError>}
        <DialogFooter className="mt-6">
          <DialogCancel onClick={close} disabled={saving} />
          <Button type="button" onClick={onSwitch} disabled={!data} loading={saving}>{t("switch.confirm")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
