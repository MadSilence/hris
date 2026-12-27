"use client";

import { useRef, useState, type FC, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { PublicHolidayDayPart } from "@/api/modules/publicHolidays/holidays/dto";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { FieldError } from "@/components/desact/field-error";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/desact/select";
import { FormError } from "@/components/feedback/FormError";
import { useHolidayMutation } from "@/components/modules/publicHolidays/data";
import { ConfirmCancelModal, submitFormIn } from "@/components/ui/ConfirmCancelModal";
import { DateRangePicker, type IsoRange } from "@/components/ui/DatePicker";
import { messageForError } from "@/lib/errors/errorMessages";

/** The longest holiday and the most lines the server takes. */
export const MAX_HOLIDAY_DAYS = 31;
const MAX_LINES = 100;
export const MAX_HOLIDAY_NAME = 200;

type Line = { key: number; name: string; range: IsoRange | null; dayPart: PublicHolidayDayPart };

const isBlank = (line: Line) => !line.name.trim() && !line.range;

const LINE = "grid grid-cols-[minmax(0,1fr)_32px] items-start gap-2 sm:grid-cols-[minmax(0,1fr)_210px_120px_32px]";

/** Mounted while open. A line for each holiday; one left empty is not counted. */
export const AddHolidaysDialog: FC<{
  calendarId: string;
  /** The day that was pressed, in the first line. */
  date?: string;
  /** The year on the page. */
  year?: number;
  onClose: () => void;
  /** The year of the first holiday added. */
  onAdded: (year: number) => void;
}> = ({ calendarId, date, year, onClose, onAdded }) => {
  const t = useTranslations("holidays.holidays.form");
  const nextKey = useRef(1);
  const [lines, setLines] = useState<Line[]>([
    { key: 0, name: "", range: date ? { start: date, end: date } : null, dayPart: PublicHolidayDayPart.FullDay },
  ]);
  const [tried, setTried] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const add = useHolidayMutation("addHolidaysAction");

  const filled = lines.filter((line) => !isBlank(line));
  // The date of the pressed day is not something the person typed.
  const dirty = lines.some((line) => line.name.trim() !== "" || (line.range !== null && line.range.start !== date));

  const change = (key: number, part: Partial<Line>) =>
    setLines((before) => before.map((line) => (line.key === key ? { ...line, ...part } : line)));
  const another = () =>
    setLines((before) => [...before, { key: nextKey.current++, name: "", range: null, dayPart: PublicHolidayDayPart.FullDay }]);
  const close = () => {
    if (add.isPending) return;
    if (dirty) setLeaving(true);
    else onClose();
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (add.isPending || filled.length === 0) return;
    setTried(true);
    const input = filled.flatMap(({ name, range, dayPart }) =>
      name.trim() && range ? [{ name: name.trim(), from: range.start, to: range.end, dayPart }] : [],
    );
    if (input.length < filled.length) return;
    try {
      await add.mutateAsync([calendarId, input]);
    } catch {
      // The refusal is the mutation's error, shown under the lines.
      return;
    }
    onAdded(Number(input.map((one) => one.from).sort()[0].slice(0, 4)));
    onClose();
  };

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && close()}>
        <DialogContent ref={box} frame="simple" className="sm:max-w-[720px]" aria-describedby={undefined}>
          <form onSubmit={(event) => void submit(event)} noValidate>
            <DialogHeader>
              <DialogTitle>{t("addTitle")}</DialogTitle>
            </DialogHeader>
            <div className="mt-5 flex flex-col gap-2.5">
              <div aria-hidden className={`${LINE} hidden text-label text-primary sm:grid`}>
                <span>{t("name")}</span>
                <span>{t("date")}</span>
                <span>{t("length")}</span>
              </div>
              {lines.map((line, index) => {
                const checked = tried && !isBlank(line);
                const noName = checked && !line.name.trim();
                const noDate = checked && !line.range;
                return (
                  <div key={line.key} role="group" aria-label={line.name.trim() || String(index + 1)} className={LINE}>
                    <div className="min-w-0">
                      <Input
                        value={line.name}
                        maxLength={MAX_HOLIDAY_NAME}
                        onChange={(event) => change(line.key, { name: event.target.value })}
                        aria-label={t("name")}
                        aria-invalid={noName || undefined}
                        disabled={add.isPending}
                        autoFocus={index === lines.length - 1}
                      />
                      {noName && <FieldError>{t("nameRequired")}</FieldError>}
                    </div>
                    <div className="min-w-0 max-sm:col-start-1">
                      <DateRangePicker
                        singleDay
                        openOnYear={year}
                        value={line.range}
                        onChange={(range) => change(line.key, { range })}
                        placeholder={t("pickDate")}
                        ariaLabel={t("date")}
                        maxDays={MAX_HOLIDAY_DAYS}
                        clearable={false}
                        invalid={noDate}
                        disabled={add.isPending}
                      />
                      {noDate && <FieldError>{t("dateRequired")}</FieldError>}
                    </div>
                    <div className="max-sm:col-start-1">
                      <Select
                        value={line.dayPart}
                        onValueChange={(dayPart) => change(line.key, { dayPart: dayPart as PublicHolidayDayPart })}
                        disabled={add.isPending}
                      >
                        <SelectTrigger aria-label={t("length")} className="w-full"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value={PublicHolidayDayPart.FullDay}>{t("full")}</SelectItem>
                          <SelectItem value={PublicHolidayDayPart.HalfDay}>{t("half")}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    {lines.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={t("removeLine")}
                        disabled={add.isPending}
                        onClick={() => setLines((before) => before.filter((one) => one.key !== line.key))}
                        className="mt-0.5 max-sm:col-start-2 max-sm:row-start-1"
                      >
                        <Icon icon={Cancel01Icon} size="sm" />
                      </Button>
                    )}
                  </div>
                );
              })}
              <div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  glyph="add"
                  disabled={add.isPending || lines.length >= MAX_LINES}
                  onClick={another}
                  className="-ml-3 text-accent-text"
                >
                  {t("another")}
                </Button>
              </div>
              <p className="text-hint text-tertiary">{t("severalHint")} {t("halfHint")}</p>
            </div>
            <FormError message={add.error ? messageForError(add.error) : null} className="mt-4" />
            <DialogFooter className="mt-7">
              <DialogCancel disabled={add.isPending} onClick={close} />
              <Button type="submit" disabled={filled.length === 0} loading={add.isPending}>
                {t("add", { count: filled.length })}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmCancelModal
        isOpen={leaving}
        onSaveAction={() => submitFormIn(box)}
        onCancelAction={() => setLeaving(false)}
        onConfirmAction={onClose}
        changes={filled.length}
      />
    </>
  );
};
