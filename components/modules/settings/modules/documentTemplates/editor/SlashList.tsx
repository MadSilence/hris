"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { PencilEdit02Icon, SignatureIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";
import { useFieldLabel } from "../hooks";
import type { SlashChoice } from "./slashFields";

const WIDTH = 340;
const ROW = 36;

/** The list "/" opens at the caret; the keys are handled by the text, which keeps the focus. */
export const SlashList: React.FC<{
  items: SlashChoice[];
  rect: DOMRect;
  active: number;
  samples: Record<string, string>;
  onHover: (index: number) => void;
  onPick: (item: SlashChoice) => void;
}> = ({ items, rect, active, samples, onHover, onPick }) => {
  const t = useTranslations("documentTemplates.slash");
  const label = useFieldLabel();
  const fields = items.filter((i) => i.type === "field");
  const signing = items.filter((i) => i.type !== "field");
  const height = items.length * ROW + (fields.length > 0 ? 28 : 0) + (signing.length > 0 ? 28 : 0) + 12;
  const above = rect.bottom + 12 + height > window.innerHeight - 16 && rect.top - 12 - height > 16;

  const row = (item: SlashChoice) => {
    const index = items.indexOf(item);
    return (
      <div
        key={item.type === "field" ? item.key : item.type}
        role="option"
        aria-selected={index === active}
        onMouseMove={() => index !== active && onHover(index)}
        // Before the text loses the focus and the list with it.
        onMouseDown={(event) => {
          event.preventDefault();
          onPick(item);
        }}
        className={cn("flex h-9 cursor-pointer items-center gap-2.5 rounded-control px-2.5 text-body", index === active ? "bg-accent-subtle text-accent-text" : "text-primary")}
      >
        {item.type === "field" ? (
          <>
            <span className="min-w-0 flex-1 truncate">{label(item.key)}</span>
            {samples[item.key] && <span className="max-w-[45%] truncate text-hint text-tertiary">{samples[item.key]}</span>}
          </>
        ) : (
          <>
            <Icon icon={item.type === "signature" ? SignatureIcon : PencilEdit02Icon} size="sm" className="text-secondary" />
            {t(item.type)}
          </>
        )}
      </div>
    );
  };

  return createPortal(
    <div
      role="listbox"
      aria-label={t("label")}
      className="fixed z-50 max-h-[60vh] overflow-y-auto rounded-tint border border-divider bg-overlay p-1.5 shadow-dialog"
      style={{
        width: WIDTH,
        left: Math.max(16, Math.min(rect.left - 12, window.innerWidth - WIDTH - 16)),
        ...(above ? { bottom: window.innerHeight - rect.top + 12 } : { top: rect.bottom + 12 }),
      }}
    >
      {fields.length > 0 && <div className="flex h-7 items-center px-2.5 text-hint font-medium text-tertiary">{t("fields")}</div>}
      {fields.map(row)}
      {signing.length > 0 && <div className="flex h-7 items-center px-2.5 text-hint font-medium text-tertiary">{t("signing")}</div>}
      {signing.map(row)}
    </div>,
    document.body,
  );
};
