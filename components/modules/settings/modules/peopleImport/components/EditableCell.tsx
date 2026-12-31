"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Alert02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import type { PeopleImportCellErrorDTO, PeopleImportRowDTO } from "@/api/modules/peopleImport/dto";
import { messageForCode } from "@/lib/errors/errorMessages";
import { cn } from "@/lib/cn";

/** What the server holds in one cell of a file. */
const MAX_CELL_LENGTH = 1000;

export type CellAddress = { row: PeopleImportRowDTO; column: number };

export const errorsAt = ({ row, column }: CellAddress): PeopleImportCellErrorDTO[] => row.errors.filter((e) => e.column === column);

/** A cell of the file: its value, and a click away from being typed over. Enter and leaving it keep, Escape does not. */
export const EditableCell: React.FC<{
  at: CellAddress;
  header: string;
  /** Typed and not sent yet. */
  draft?: string;
  /** The value as it reads, when it is not what is typed: "12 days". */
  shown?: string | null;
  strong?: boolean;
  disabled?: boolean;
  onCommit: (value: string) => void;
}> = ({ at, header, draft, shown, strong, disabled, onCommit }) => {
  const t = useTranslations("peopleImport");
  const [typing, setTyping] = React.useState<string | null>(null);
  const field = React.useRef<HTMLButtonElement>(null);
  const kept = draft ?? at.row.cells[at.column] ?? "";
  // A cell typed over is right until the next check says otherwise.
  const wrong = draft === undefined ? errorsAt(at) : [];

  const close = (value: string | null, refocus: boolean) => {
    setTyping(null);
    if (value !== null && value.trim() !== kept.trim()) onCommit(value.trim());
    if (refocus) requestAnimationFrame(() => field.current?.focus());
  };

  if (typing !== null) {
    return (
      <input
        autoFocus
        value={typing}
        maxLength={MAX_CELL_LENGTH}
        aria-label={t("rows.cellAria", { header, row: at.row.rowNumber, value: kept || t("rows.empty") })}
        onChange={(event) => setTyping(event.target.value)}
        onBlur={() => close(typing, false)}
        onKeyDown={(event) => {
          if (event.key === "Enter") close(typing, true);
          else if (event.key === "Escape") {
            event.stopPropagation();
            close(null, true);
          }
        }}
        className="h-9 w-full min-w-32 rounded-control border border-accent bg-card px-2 text-label font-normal text-primary shadow-focus outline-none"
      />
    );
  }
  const text = draft ?? shown ?? kept;
  return (
    <button
      ref={field}
      type="button"
      disabled={disabled}
      onClick={() => setTyping(kept)}
      aria-label={t("rows.cellAria", { header, row: at.row.rowNumber, value: text || t("rows.empty") })}
      aria-invalid={wrong.length > 0 || undefined}
      title={wrong.map((e) => messageForCode(e.code, undefined, e.params)).join("\n") || undefined}
      className={cn(
        "flex w-full min-w-0 flex-col justify-center rounded-control px-3.5 py-1 text-left text-label font-normal text-primary outline-none focus-visible:shadow-focus",
        wrong.length > 0 ? "min-h-[55px] bg-status-declined-bg font-medium" : "min-h-[43px] hover:bg-accent-subtle",
        strong && "text-body font-semibold",
      )}
    >
      <span className="block w-full max-w-64 truncate">{text || <span className="text-tertiary">—</span>}</span>
      {wrong.length > 0 && (
        <span className="mt-1 flex max-w-72 items-center gap-1 text-hint font-normal text-danger-text">
          <Icon icon={Alert02Icon} size="sm" className="size-3 shrink-0" />
          <span className="truncate">{messageForCode(wrong[0].code, undefined, wrong[0].params)}</span>
        </span>
      )}
    </button>
  );
};
