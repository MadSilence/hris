"use client";

import { FC, useState } from "react";
import { useTranslations } from "next-intl";
import { Download04Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/desact/dialog";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { FormError } from "@/components/feedback/FormError";
import { ForbiddenError } from "@/components/clients/exceptions";
import { messageForError } from "@/lib/errors/errorMessages";
import {
  ExportDataForm,
  type ExportDataFormValues,
} from "@/components/ui/ExportDataModal";
import { triggerExportPostDownload } from "@/components/ui/ExportDataModal/triggerExportDownload";
import { useShortDates } from "@/lib/date";
import type { FilterDTO } from "@/models/user/fields";

type Props = {
  from: string;
  to: string;
  q?: string;
  filters: FilterDTO[];
  /** Only the people off that day (ISO), when "off today" is on. */
  offOn?: string | null;
  /** The board of one person: only they are in the file. */
  person?: string | null;
};

/**
 * Export of the board: the days on screen, the search and the filters as a file — one row per person, one column per
 * day, each cell what the board shows this reader. Offered with `PEOPLE.PROFILE` EDIT, which the server also asks for:
 * a control that can only be refused is not offered.
 */
export const CompanyCalendarExport: FC<Props> = ({ from, to, q, filters, offOn = null, person = null }) => {
  const t = useTranslations("calendar");
  const tCommon = useTranslations("common");
  const shortDates = useShortDates();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const close = () => {
    if (busy) return;
    setOpen(false);
    setErrorMessage(null);
  };

  const onConfirm = async ({ format }: ExportDataFormValues) => {
    setBusy(true);
    setErrorMessage(null);
    try {
      await triggerExportPostDownload("/api/calendar/company/export", format, {
        from,
        to,
        q: q ?? null,
        filters: filters.length ? filters : null,
        offOn,
        personId: person,
        format,
      });
      setOpen(false);
    } catch (error) {
      // A refusal is already on screen (`hris:forbidden`); anything else stays beside the button.
      if (error instanceof ForbiddenError) setOpen(false);
      else setErrorMessage(messageForError(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PermissionGate resource="PEOPLE.PROFILE" action="EDIT">
        <Button
          type="button"
          variant="secondary"
          size="icon"
          aria-label={t("export.exportAria")}
          title={tCommon("actions.export")}
          onClick={() => setOpen(true)}
        >
          <Icon icon={Download04Icon} size="sm" />
        </Button>
        <Dialog open={open} onOpenChange={(next) => !next && close()}>
          <DialogContent hideClose className="sm:max-w-xl">
            <DialogHeader>
              <DialogTitle>{t("export.title")}</DialogTitle>
              <DialogDescription>
                {t("export.description")}
              </DialogDescription>
            </DialogHeader>
            <FormError message={errorMessage} />
            <ExportDataForm
              isLoading={busy}
              includedText={t("export.included", { from: shortDates.date(from), to: shortDates.date(to) })}
              onCancelAction={close}
              onSubmitAction={onConfirm}
            />
          </DialogContent>
        </Dialog>
      </PermissionGate>
    </>
  );
};
