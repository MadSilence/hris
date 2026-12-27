"use client";

import { FC, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/desact/dialog";
import { Switch } from "@/components/desact/switch";
import { FormError } from "@/components/feedback/FormError";
import { ForbiddenError } from "@/components/clients/exceptions";
import { messageForError } from "@/lib/errors/errorMessages";
import {
  ExportDataForm,
  type ExportDataFormValues,
} from "@/components/modules/settings/shared/ExportDataModal/ExportDataForm";
import { triggerExportPostDownload } from "@/components/modules/settings/shared/ExportDataModal/triggerExportDownload";
import type { ColumnItem } from "@/models/userTable";
import type { FilterDTO } from "@/models/user/fields";
import type { PeopleExportRequest } from "@/models/user/peopleExport";

export type PeopleExportSort = { fieldId: string; dir: "asc" | "desc" } | null;

export type PeopleExportProps = {
  /** The table's columns, in the table's order; `checked` is what the view shows. */
  columns: ColumnItem[];
  filters: FilterDTO[];
  query: string;
  /** Whom the table holds: the Drafts segment, the people at work, or everyone. */
  drafts: PeopleExportRequest["drafts"];
  /** Whether *Hide samples* is on: the file holds the rows the table shows. */
  hidingSamples?: boolean;
  /**
   * The table's sort. Optional only because the topbar does not own it; without it the file is in
   * the table's default order (first name, ascending).
   */
  sort?: PeopleExportSort;
};

const DEFAULT_SORT: NonNullable<PeopleExportSort> = { fieldId: "first_name", dir: "asc" };

/** The same two-character floor the table applies before it sends a search term. */
const searchTermOf = (query: string): string | null => {
  const q = query.trim();
  return q.length >= 2 ? q : null;
};

/**
 * The export request: the view as the table has it. The backend decides — a column the caller may not read is
 * dropped there, not here.
 */
export const buildPeopleExportRequest = (
  props: PeopleExportProps,
  allColumns: boolean,
  format: PeopleExportRequest["format"],
): PeopleExportRequest => {
  const sort = props.sort ?? DEFAULT_SORT;
  const ids = (allColumns ? props.columns : props.columns.filter((c) => c.checked)).map((c) => c.id);
  return {
    q: searchTermOf(props.query),
    sortField: sort.fieldId,
    sortDir: sort.dir,
    filters: props.filters.length ? props.filters : null,
    drafts: props.drafts ?? null,
    samples: props.hidingSamples ? "EXCLUDE" : null,
    columns: ids,
    allColumns,
    format,
  };
};

/**
 * Export table (the People page's ⋯ menu): the format dialog every other export uses, plus the "all columns" switch.
 * The menu item is offered only to a caller holding `PEOPLE.PROFILE EDIT`, which the backend demands. The gate is UX;
 * the refusal is the server's.
 */
export const PeopleExport: FC<PeopleExportProps & { open: boolean; onOpenChange: (open: boolean) => void }> = ({
  open,
  onOpenChange: setOpen,
  ...props
}) => {
  const t = useTranslations("organization");
  const tCommon = useTranslations("common");
  const [allColumns, setAllColumns] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const includedText = useMemo(() => {
    if (allColumns) {
      return t("export.includedAll");
    }
    const shown = props.columns.filter((c) => c.checked).map((c) => c.label);
    const list = shown.length ? shown.join(", ") : tCommon("fields.personName");
    return t("export.includedShown", { list });
  }, [allColumns, props.columns, t, tCommon]);

  const close = () => {
    if (busy) return;
    setOpen(false);
    setErrorMessage(null);
  };

  const onConfirm = async ({ format }: ExportDataFormValues) => {
    setBusy(true);
    setErrorMessage(null);
    try {
      await triggerExportPostDownload(
        "/api/users/export",
        format,
        buildPeopleExportRequest(props, allColumns, format),
      );
      setOpen(false);
    } catch (error) {
      // A refusal has already been put on screen by the client (`hris:forbidden`), and there is
      // nothing to retry in this dialog; anything else stays next to the button that was pressed.
      if (error instanceof ForbiddenError) {
        setOpen(false);
      } else {
        setErrorMessage(messageForError(error));
      }
    } finally {
      setBusy(false);
    }
  };

  return (
      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (!next) close();
        }}
      >
        <DialogContent hideClose className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{t("export.title")}</DialogTitle>
            <DialogDescription>
              {t("export.description")}
            </DialogDescription>
          </DialogHeader>

          <FormError message={errorMessage} />

          <label className="flex items-start justify-between gap-4 rounded-control border border-divider px-4 py-3">
            <span>
              <span className="block text-body font-medium">{t("export.allColumns")}</span>
              <span className="mt-0.5 block text-hint text-tertiary">
                {t("export.allColumnsHint")}
              </span>
            </span>
            <Switch
              className="mt-0.5"
              checked={allColumns}
              disabled={busy}
              onCheckedChange={setAllColumns}
              aria-label={t("export.allColumns")}
            />
          </label>

          <ExportDataForm
            isLoading={busy}
            includedText={includedText}
            onCancelAction={close}
            onSubmitAction={onConfirm}
          />
        </DialogContent>
      </Dialog>
  );
};
