"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { PeopleImportRowDTO } from "@/api/modules/peopleImport/dto";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Input } from "@/components/desact/input";
import { FormError } from "@/components/feedback/FormError";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { SettingsField } from "@/components/ui/SettingsSheet";
import { messageForCode } from "@/lib/errors/errorMessages";
import { errorsAt } from "./EditableCell";
import type { Column, PeopleTab } from "./fileRows";

/** One person of the file, whole: every column of theirs, by tab. */
export const PersonWindow: React.FC<{
  row: PeopleImportRowDTO;
  names: Column[];
  tabs: { tab: PeopleTab; columns: Column[] }[];
  saving: boolean;
  error: string | null;
  onSave: (edits: { rowNumber: number; column: number; value: string | null }[]) => void;
  onClose: () => void;
}> = ({ row, names, tabs, saving, error, onSave, onClose }) => {
  const t = useTranslations("peopleImport");
  const tCommon = useTranslations("common");
  const ids = React.useId();
  const [tab, setTab] = React.useState<PeopleTab>(tabs[0]?.tab ?? "main");
  const [typed, setTyped] = React.useState<Record<number, string>>({});
  const current = tabs.find((one) => one.tab === tab) ?? tabs[0];
  const columns = current === tabs[0] ? [...names, ...(current?.columns ?? [])] : current.columns;
  const changes = Object.entries(typed)
    .map(([column, value]) => ({ rowNumber: row.rowNumber, column: Number(column), value: value.trim() || null }))
    .filter((edit) => (edit.value ?? "") !== (row.cells[edit.column] ?? ""));

  const save = () => (changes.length === 0 ? onClose() : onSave(changes));

  return (
    <Dialog open onOpenChange={(open) => !open && !saving && onClose()}>
      <DialogContent unsaved={changes.length > 0} frame="simple" className="p-7 sm:max-w-[720px]" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>{row.name || t("rows.nobody")}</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            save();
          }}
        >
          {tabs.length > 1 && (
            <SegmentedControl
              className="mt-5"
              size="pill"
              fill={false}
              aria-label={t("rows.tabsAria")}
              value={current.tab}
              onChange={setTab}
              options={tabs.map((one) => ({ value: one.tab, label: t(`rows.${one.tab}`) }))}
            />
          )}
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {columns.map((column) => {
              const id = `${ids}-${column.index}`;
              const wrong = typed[column.index] === undefined ? errorsAt({ row, column: column.index })[0] : undefined;
              return (
                <SettingsField key={column.index} label={column.header} htmlFor={id} error={wrong ? messageForCode(wrong.code, undefined, wrong.params) : null}>
                  <Input
                    id={id}
                    maxLength={1000}
                    value={typed[column.index] ?? row.cells[column.index] ?? ""}
                    onChange={(event) => setTyped((now) => ({ ...now, [column.index]: event.target.value }))}
                  />
                </SettingsField>
              );
            })}
          </div>
          <FormError message={error} className="mt-4" />
          <DialogFooter className="mt-8">
            <DialogCancel disabled={saving} onClick={onClose} />
            <Button type="submit" loading={saving}>{tCommon("actions.save")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
