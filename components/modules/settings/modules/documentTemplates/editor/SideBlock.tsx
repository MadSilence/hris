"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Cancel01Icon, InputTextIcon, PencilEdit02Icon, Settings01Icon, SignatureIcon, Time04Icon } from "@hugeicons/core-free-icons";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { cn } from "@/lib/cn";
import type { TemplateField } from "@/models/documentTemplates";
import { FieldList } from "./FieldList";

export type SideTab = "insert" | "settings" | "versions";
const TABS: { id: SideTab; icon: IconSvgElement }[] = [
  { id: "insert", icon: InputTextIcon },
  { id: "settings", icon: Settings01Icon },
  { id: "versions", icon: Time04Icon },
];

const BigItem: React.FC<{ icon: IconSvgElement; title: string; hint: string; onPress: () => void }> = ({ icon, title, hint, onPress }) => (
  <button
    type="button"
    onMouseDown={(event) => event.preventDefault()}
    onClick={onPress}
    className="flex h-[62px] w-full items-center gap-3 rounded-tint border border-divider bg-card px-3 text-left shadow-raised outline-none hover:border-strong focus-visible:shadow-focus"
  >
    <Icon icon={icon} size="md" className="shrink-0 text-accent-text" />
    <span className="min-w-0">
      <span className="block text-body font-medium text-primary">{title}</span>
      <span className="block text-hint text-tertiary">{hint}</span>
    </span>
  </button>
);

export const InsertBlock: React.FC<{ fields: TemplateField[]; onField: (key: string) => void; onSignature: () => void; onFillIn: () => void }> = ({
  fields,
  onField,
  onSignature,
  onFillIn,
}) => {
  const t = useTranslations("documentTemplates.block");
  return (
    <>
      <div className="flex flex-col gap-2">
        <BigItem icon={SignatureIcon} title={t("signature")} hint={t("signatureHint")} onPress={onSignature} />
        <BigItem icon={PencilEdit02Icon} title={t("fillIn")} hint={t("fillInHint")} onPress={onFillIn} />
      </div>
      <FieldList fields={fields} onPick={onField} />
    </>
  );
};

/** The block on the right: three tabs, or, folded, three icons that open one of them over the page. */
export const SideBlock: React.FC<{
  folded: boolean;
  tab: SideTab;
  /** Folded, whether the tab is open over the page. */
  open: boolean;
  onTab: (tab: SideTab) => void;
  onOpen: (open: boolean) => void;
  children: React.ReactNode;
}> = ({ folded, tab, open, onTab, onOpen, children }) => {
  const t = useTranslations("documentTemplates.block");
  if (!folded) {
    return (
      <aside
        aria-label={t("label")}
        className="flex max-h-full w-[348px] shrink-0 flex-col gap-5 self-start overflow-y-auto rounded-panel bg-card px-[18px] pt-4 pb-[22px] shadow-bar"
      >
        <SegmentedControl
          aria-label={t("label")}
          size="window"
          value={tab}
          options={TABS.map((one) => ({ value: one.id, label: t(one.id) }))}
          onChange={onTab}
          className="shrink-0"
        />
        {children}
      </aside>
    );
  }
  return (
    <div className="relative shrink-0 self-start">
      <div role="toolbar" aria-orientation="vertical" aria-label={t("label")} className="flex w-[52px] flex-col gap-1 rounded-card bg-card p-1.5 shadow-bar">
        {TABS.map((one) => {
          const on = open && one.id === tab;
          return (
            <button
              key={one.id}
              type="button"
              aria-label={t(one.id)}
              title={t(one.id)}
              aria-expanded={on}
              onClick={() => {
                onTab(one.id);
                onOpen(!on);
              }}
              className={cn(
                "flex size-10 items-center justify-center rounded-popover outline-none focus-visible:shadow-focus",
                on ? "bg-accent-muted text-accent-text" : "text-secondary hover:bg-subtle hover:text-primary",
              )}
            >
              <Icon icon={one.icon} size="md" />
            </button>
          );
        })}
      </div>
      {open && (
        <aside
          aria-label={t(tab)}
          onKeyDown={(event) => {
            if (event.key === "Escape") onOpen(false);
          }}
          className="absolute top-0 right-full z-20 mr-5 flex max-h-[70vh] w-[340px] flex-col gap-5 overflow-y-auto rounded-panel bg-card px-[18px] pt-4 pb-[22px] shadow-dialog"
        >
          <div className="flex h-9 shrink-0 items-center justify-between">
            <h2 className="text-record font-semibold text-primary">{t(tab)}</h2>
            <button
              type="button"
              aria-label={t("close")}
              onClick={() => onOpen(false)}
              className="flex size-9 items-center justify-center rounded-control text-secondary outline-none hover:bg-subtle focus-visible:shadow-focus"
            >
              <Icon icon={Cancel01Icon} size="md" />
            </button>
          </div>
          {children}
        </aside>
      )}
    </div>
  );
};
