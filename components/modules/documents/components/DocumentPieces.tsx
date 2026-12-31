"use client";

import * as React from "react";
import type { IconSvgElement } from "@hugeicons/react";
import {
  ArrowDown01Icon,
  ArrowUp01Icon,
  Doc01Icon,
  File01Icon,
  Image01Icon,
  Pdf01Icon,
  ViewIcon,
  ViewOffSlashIcon,
  Xls01Icon,
  Zip01Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";
import { useDisplayLocale } from "@/lib/date";
import { MiddleTruncate } from "@/components/ui/MiddleTruncate";

/* The pieces every Documents list draws the same way, in one place so the tab, the section and the pickers cannot drift apart. */

type FileKind = "pdf" | "doc" | "xls" | "img" | "zip" | "file";

export const fileKindOf = (mimeType: string | null | undefined, name?: string | null): FileKind => {
  const m = (mimeType ?? "").toLowerCase();
  const ext = (name ?? "").toLowerCase().split(".").pop() ?? "";
  if (m.includes("pdf") || ext === "pdf") return "pdf";
  if (m.startsWith("image/")) return "img";
  if (m.includes("sheet") || m.includes("excel") || m.includes("csv") || ["xls", "xlsx", "csv"].includes(ext)) return "xls";
  if (m.includes("zip") || m.includes("compressed") || ["zip", "rar", "7z"].includes(ext)) return "zip";
  if (m.includes("word") || m.includes("msword") || m.includes("document") || ["doc", "docx", "odt", "rtf"].includes(ext)) return "doc";
  return "file";
};

/** The tag colour per file type. */
const TILE: Record<FileKind, { icon: IconSvgElement; className: string }> = {
  pdf: { icon: Pdf01Icon, className: "bg-tag-berry-bg text-tag-berry-bar" },
  doc: { icon: Doc01Icon, className: "bg-tag-indigo-bg text-tag-indigo-bar" },
  xls: { icon: Xls01Icon, className: "bg-tag-teal-bg text-tag-teal-bar" },
  img: { icon: Image01Icon, className: "bg-tag-ocean-bg text-tag-ocean-bar" },
  zip: { icon: Zip01Icon, className: "bg-tag-bronze-bg text-tag-bronze-bar" },
  file: { icon: File01Icon, className: "bg-mist text-secondary" },
};

/** The file-type tile in the type's tag colour; `sm` is the smaller size. */
export function FileTypeTile({
  mimeType,
  name,
  size = "md",
  className,
}: {
  mimeType: string | null | undefined;
  name?: string | null;
  size?: "md" | "sm";
  className?: string;
}) {
  const tile = TILE[fileKindOf(mimeType, name)];
  return (
    <span
      aria-hidden
      className={cn(
        "grid flex-none place-items-center",
        size === "sm" ? "size-6 rounded-tag [&_svg]:size-4" : "size-7 rounded-control [&_svg]:size-[18px]",
        tile.className,
        className,
      )}
    >
      <Icon icon={tile.icon} />
    </span>
  );
}

/** A view switch's label: an optional icon, the word, and the count in its own pill. */
export function ViewLabel({ icon, label, count }: { icon?: IconSvgElement; label: string; count?: number | null }) {
  const locale = useDisplayLocale();
  return (
    <span className="inline-flex items-center gap-1.5">
      {icon && <Icon icon={icon} size="sm" />}
      <span>{label}</span>
      {count !== undefined && count !== null && (
        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-tag bg-mist px-1.5 text-label font-medium tabular-nums text-secondary">
          {count.toLocaleString(locale)}
        </span>
      )}
    </span>
  );
}

/**
 * A document's name in a row: one click opens it, and on row hover the name lifts like a person chip so the
 * row reads as clickable. A long name is cut with … and shown whole in a tooltip only when cut.
 */
export function DocumentName({ name, className }: { name: string; className?: string }) {
  // The pill reaches past each side via `::before`: negative margins inside a shrinking item cut the name short.
  return (
    <span
      className={cn(
        "relative isolate inline-flex min-w-0 max-w-full py-0.5 text-body font-semibold text-primary",
        "before:pointer-events-none before:absolute before:inset-y-0 before:-inset-x-1.5 before:-z-10 before:rounded-control before:transition-colors before:content-['']",
        "group-hover/row:before:bg-card group-hover/row:before:shadow-card",
        className,
      )}
    >
      <MiddleTruncate text={name} />
    </span>
  );
}

/** Who can see a file: an eye or a crossed eye, and the word. */
export function VisibilityCell({ hidden, label }: { hidden: boolean; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-body text-secondary">
      <Icon icon={hidden ? ViewOffSlashIcon : ViewIcon} size="sm" className="size-3.5 text-tertiary" />
      {label}
    </span>
  );
}

/** A sortable header: the sorted one shows its chevron, the others show it on hover. */
export function SortHeader({
  label,
  active,
  ascending,
  onClick,
}: {
  label: string;
  active: boolean;
  ascending: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn("group/sort inline-flex items-center gap-1 hover:text-primary", active && "text-primary")}
    >
      {label}
      <Icon
        icon={active && !ascending ? ArrowDown01Icon : ArrowUp01Icon}
        size="sm"
        className={cn("size-3.5", !active && "opacity-0 group-hover/sort:opacity-60")}
      />
    </button>
  );
}

/** A focused row opens on Enter; Enter on a control inside it is that control's. */
export const onRowEnter = (open: () => void) => (event: React.KeyboardEvent<HTMLElement>) => {
  if (event.key !== "Enter" || event.target !== event.currentTarget) return;
  event.preventDefault();
  open();
};

/**
 * A row opens on one click, but not when the click came from a control inside it or from a menu portalled
 * out of it (React bubbles a portal's clicks through the row).
 */
export const isRowClick = (event: React.MouseEvent<HTMLElement>) => {
  const target = event.target as HTMLElement | null;
  if (!target || !event.currentTarget.contains(target)) return false;
  return !target.closest("button, a, input, label, [role='checkbox'], [role='menuitem'], [data-row-control]");
};
