"use client";

import React, { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/desact/table";
import { LinkSquare02Icon } from "@hugeicons/core-free-icons";
import { FormError } from "@/components/feedback/FormError";
import { FieldError } from "@/components/desact/field-error";
import { messageForError } from "@/lib/errors/errorMessages";
import type {
  PeopleImportDateFormat,
  PeopleImportDecimalSeparator,
  PeopleImportDTO,
} from "@/api/modules/peopleImport/dto";
import { useUpdatePeopleImport } from "@/components/modules/settings/modules/peopleImport/hooks";
import { fieldLabel } from "./fieldLabel";
import { ImportSheet } from "./parts";
import { SearchableSelect } from "@/components/ui/SearchableSelect";

/** Radix refuses an empty value, so "not imported" has a name of its own. */
const SKIP = "__skip__";

/** Each separator shown by an example number — a format, not a word. */
const DECIMALS: { value: PeopleImportDecimalSeparator; example: string }[] = [
  { value: "DOT", example: "1,234.5" },
  { value: "COMMA", example: "1.234,5" },
];

/**
 * Which field each column of a file fills: guessed already, and asked of the reader where a required one was not found.
 * Saving checks every row again.
 */
export const MatchColumns: React.FC<{ anImport: PeopleImportDTO; onBack?: () => void; onStartOver: () => void; onDone: () => void }> = ({
  anImport,
  onBack,
  onStartOver,
  onDone,
}) => {
  const tCommon = useTranslations("common");
  const t = useTranslations("peopleImport");
  const [mapping, setMapping] = useState<Record<string, string>>(anImport.mapping);
  const [dateFormat, setDateFormat] = useState<PeopleImportDateFormat>(anImport.dateFormat);
  const [decimal, setDecimal] = useState<PeopleImportDecimalSeparator>(anImport.decimalSeparator);
  const [error, setError] = useState<string | null>(null);
  const [tried, setTried] = useState(false);

  const update = useUpdatePeopleImport();
  const busy = update.isPending;

  const fieldsById = useMemo(() => new Map(anImport.fields.map((f) => [f.id, f])), [anImport.fields]);
  const used = new Set(Object.values(mapping));
  const missingRequired = anImport.fields.filter((f) => f.required && !used.has(f.id));

  const choose = (column: number, fieldId: string) => {
    setMapping((current) => {
      const next = { ...current };
      // A field fills one column: choosing it here takes it from wherever it was.
      for (const [key, value] of Object.entries(next)) {
        if (value === fieldId) delete next[key];
      }
      if (fieldId === SKIP) delete next[String(column)];
      else next[String(column)] = fieldId;
      return next;
    });
  };

  const save = () => {
    setTried(true);
    // What is still to match is named above the button.
    if (missingRequired.length > 0) return;
    setError(null);
    update.mutate(
      { batchId: anImport.batchId, id: anImport.id, body: { version: anImport.version, mapping, dateFormat, decimalSeparator: decimal } },
      { onSuccess: onDone, onError: (e) => setError(messageForError(e)) },
    );
  };

  return (
    <ImportSheet
      icon={LinkSquare02Icon}
      title={t("map.title")}
      hint={t("map.about", { count: anImport.rowCount, fileName: anImport.fileName })}
      footer={
        <>
          <Button type="button" variant="secondary" onClick={onBack ?? onStartOver}>
            {onBack ? tCommon("actions.back") : t("found.startOver")}
          </Button>
          <Button type="button" loading={busy} onClick={save}>{t("map.continue")}</Button>
        </>
      }
    >
      <div className="overflow-hidden rounded-control border border-divider">
        <Table className="text-body">
          <TableHeader>
            <TableRow>
              <TableHead className="w-1/2">{t("map.columnInFile")}</TableHead>
              <TableHead>{t("map.importedAs")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {anImport.headers.map((header, column) => {
              const current = mapping[String(column)] ?? SKIP;
              return (
                <TableRow key={column} className="hover:bg-transparent">
                  <TableCell className="font-medium text-primary">{header}</TableCell>
                  <TableCell>
                    <SearchableSelect
                      className="max-w-xs"
                      aria-label={t("map.fieldFor", { header })}
                      options={[
                        ...anImport.fields.map((field) => ({
                          value: field.id,
                          label: field.required ? t("map.requiredMark", { label: fieldLabel(t, field) }) : fieldLabel(t, field),
                        })),
                        { value: SKIP, label: t("map.notImported"), special: true },
                      ]}
                      value={current}
                      onChange={(value) => choose(column, value ?? SKIP)}
                      findLabel={t("map.findField")}
                      disabled={busy}
                      clearable={false}
                    />
                    {current !== SKIP && !fieldsById.has(current) && (
                      <p className="mt-1 text-hint text-status-declined-text">{t("map.notAllowed")}</p>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* A structure file has no dates and no numbers to read. */}
      {anImport.kind !== "ORG_STRUCTURE" && (
      <div className="flex flex-wrap gap-6">
        <div className="flex flex-col gap-1 text-body">
          <span className="text-secondary">{t("map.datesLabel")}</span>
          <SearchableSelect
            aria-label={t("map.dateFormatAria")}
            options={anImport.dateFormats.map((format) => ({ value: format.value, label: format.example }))}
            value={dateFormat}
            onChange={(v) => v && setDateFormat(v as PeopleImportDateFormat)}
            findLabel={t("map.findFormat")}
            clearable={false}
            disabled={busy}
            className="w-48"
          />
          <span className="text-hint text-tertiary">{t("map.datesHint")}</span>
        </div>
        <div className="flex flex-col gap-1 text-body">
          <span className="text-secondary">{t("map.numbersLabel")}</span>
          <SearchableSelect
            aria-label={t("map.decimalAria")}
            options={DECIMALS.map((d) => ({ value: d.value, label: d.example }))}
            value={decimal}
            onChange={(v) => v && setDecimal(v as PeopleImportDecimalSeparator)}
            findLabel={t("map.findFormat")}
            clearable={false}
            disabled={busy}
            className="w-48"
          />
        </div>
      </div>
      )}

      <FormError message={error} />
      {missingRequired.length > 0 && (tried ? (
        <FieldError>{t("map.stillToMatch", { fields: missingRequired.map((f) => fieldLabel(t, f)).join(", ") })}</FieldError>
      ) : (
        <p className="text-body text-tertiary">
          {t("map.stillToMatch", { fields: missingRequired.map((f) => fieldLabel(t, f)).join(", ") })}
        </p>
      ))}
    </ImportSheet>
  );
};
