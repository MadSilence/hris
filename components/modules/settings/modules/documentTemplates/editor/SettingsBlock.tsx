"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Add01Icon, Cancel01Icon, DragDropVerticalIcon, UserIcon } from "@hugeicons/core-free-icons";
import { FieldError } from "@/components/desact/field-error";
import { Icon } from "@/components/desact/icon";
import { Label } from "@/components/desact/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/desact/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/desact/select";
import { Switch } from "@/components/desact/switch";
import { useDocumentCategories } from "@/components/modules/personalDocuments/hooks/useDocumentCategories";
import type { TemplateSigner } from "@/models/documentTemplates";
import { stepsOf } from "@/models/signers";
import { useSignerWho } from "../hooks";
import { SignerPicker, type SignerChoice } from "./SignerPicker";
import { MAX_SIGNERS, moveSigner } from "./templateText";
import type { TemplateDraftState } from "./useTemplateDraft";

const NONE = "none";

/** "Add co-signer", "Add next signer": the choice opens at the link. */
const AddSigner: React.FC<{ label: string; signers: TemplateSigner[]; onPick: (choice: SignerChoice) => void }> = ({ label, signers, onPick }) => {
  const [open, setOpen] = React.useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="inline-flex h-6 w-fit items-center gap-2 rounded-tag text-label text-accent-text outline-none hover:underline focus-visible:shadow-focus"
        >
          <Icon icon={Add01Icon} size="sm" className="size-3.5" />
          {label}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[378px] rounded-card p-[18px] shadow-dialog">
        <SignerPicker
          signers={signers}
          onPick={(choice) => {
            setOpen(false);
            onPick(choice);
          }}
        />
      </PopoverContent>
    </Popover>
  );
};

const TimeToSign: React.FC<{ days: number; onChange: (days: number) => void }> = ({ days, onChange }) => {
  const t = useTranslations("documentTemplates.settings");
  const id = React.useId();
  const [value, setValue] = React.useState(String(days));
  React.useEffect(() => setValue(String(days)), [days]);
  const next = /^\d{1,3}$/.test(value.trim()) ? Number(value) : NaN;
  const wrong = !(next >= 1 && next <= 365);
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{t("time")}</Label>
      <div
        className={`flex h-9 w-[132px] items-center gap-2 rounded-control border bg-card px-3 focus-within:shadow-focus ${wrong ? "border-status-declined-fill" : "border-strong focus-within:border-accent"}`}
      >
        <input
          id={id}
          inputMode="numeric"
          value={value}
          aria-invalid={wrong}
          aria-describedby={wrong ? `${id}-error` : undefined}
          onChange={(event) => setValue(event.currentTarget.value)}
          onBlur={() => !wrong && next !== days && onChange(next)}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.currentTarget.blur();
          }}
          className="min-w-0 flex-1 bg-transparent text-body text-primary tabular-nums outline-none"
        />
        <span className="text-body text-tertiary">{t("days")}</span>
      </div>
      {wrong && <FieldError id={`${id}-error`}>{t("timeRange")}</FieldError>}
    </div>
  );
};

/** What the document is filed under, who signs it and in which order, and for how long it may be signed. */
export const SettingsBlock: React.FC<{
  draft: TemplateDraftState;
  /** Adds a signer with a place at the end of the text; `together` is the step they join. */
  onAdd: (choice: SignerChoice, together: number | null) => void;
  /** Takes the signer's place out of the text, and the signer with it. */
  onRemove: (key: string) => void;
}> = ({ draft, onAdd, onRemove }) => {
  const t = useTranslations("documentTemplates.settings");
  const who = useSignerWho();
  const id = React.useId();
  const categories = useDocumentCategories();
  const dragged = React.useRef<string | null>(null);
  const { signers, names } = draft;
  const steps = stepsOf(signers);
  const full = signers.length >= MAX_SIGNERS;
  const active = (categories.data ?? []).filter((c) => c.isActive || c.id === draft.categoryId);

  const drop = (step: number) => ({
    onDragOver: (event: React.DragEvent) => {
      if (dragged.current) event.preventDefault();
    },
    onDrop: (event: React.DragEvent) => {
      event.preventDefault();
      if (dragged.current) draft.setSigners(moveSigner(signers, dragged.current, step));
      dragged.current = null;
    },
  });

  return (
    <>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-category`}>{t("category")}</Label>
        <Select
          value={draft.categoryId ?? NONE}
          onValueChange={(next) => void draft.change(next === NONE ? { clearCategory: true } : { categoryId: next })}
        >
          <SelectTrigger id={`${id}-category`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NONE}>{t("noCategory")}</SelectItem>
            {active.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-2" role="group" aria-label={t("whoSigns")}>
        <Label asChild>
          <span>{t("whoSigns")}</span>
        </Label>
        <div className="flex flex-col gap-2.5">
          {steps.map((step, i) => (
            <div key={step[0].order} className="flex gap-3" {...drop(step[0].order)}>
              <span
                aria-label={t("step", { step: i + 1 })}
                className="mt-2.5 flex size-6 shrink-0 items-center justify-center rounded-pill bg-accent-subtle text-hint font-semibold text-accent-text"
              >
                {i + 1}
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5 rounded-update-row border border-divider px-2.5 pt-1 pb-2.5">
                {step.map((s) => {
                  const name = who(s, names);
                  return (
                    <div key={s.key} className="flex h-11 items-center gap-2">
                      <span
                        role="button"
                        tabIndex={0}
                        draggable
                        aria-label={t("move")}
                        title={t("move")}
                        onDragStart={(event) => {
                          dragged.current = s.key;
                          event.dataTransfer.effectAllowed = "move";
                          event.dataTransfer.setData("text/plain", "");
                        }}
                        onDragEnd={() => {
                          dragged.current = null;
                        }}
                        onKeyDown={(event) => {
                          const by = event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0;
                          if (by === 0) return;
                          event.preventDefault();
                          if (s.order + by >= 1) draft.setSigners(moveSigner(signers, s.key, s.order + by));
                        }}
                        className="flex shrink-0 cursor-grab rounded-tag text-disabled outline-none focus-visible:shadow-focus"
                      >
                        <Icon icon={DragDropVerticalIcon} size="sm" />
                      </span>
                      <span className="flex size-6 shrink-0 items-center justify-center rounded-pill bg-mist text-secondary">
                        <Icon icon={UserIcon} size="sm" className="size-3.5" />
                      </span>
                      <span className="min-w-0 flex-1 truncate text-body font-medium text-primary">{name}</span>
                      {s.label && <span className="max-w-[45%] shrink-0 truncate text-label font-normal text-tertiary">{s.label}</span>}
                      <button
                        type="button"
                        aria-label={t("remove", { name })}
                        onClick={() => onRemove(s.key)}
                        className="flex size-5 shrink-0 items-center justify-center rounded-tag text-tertiary outline-none hover:text-primary focus-visible:shadow-focus"
                      >
                        <Icon icon={Cancel01Icon} size="sm" className="size-3.5" />
                      </button>
                    </div>
                  );
                })}
                {!full && <AddSigner label={t("coSigner")} signers={signers} onPick={(choice) => onAdd(choice, step[0].order)} />}
              </div>
            </div>
          ))}
          {!full && (
            <div className={steps.length > 0 ? "pl-9" : undefined} {...drop(steps.length + 1)}>
              <AddSigner label={t("nextSigner")} signers={signers} onPick={(choice) => onAdd(choice, null)} />
            </div>
          )}
        </div>
      </div>

      {!draft.requiresQes && <TimeToSign days={draft.envelopeExpiryDays} onChange={(days) => void draft.change({ envelopeExpiryDays: days })} />}
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={`${id}-paper`} className="text-body text-primary">
          {t("onPaper")}
        </label>
        <Switch id={`${id}-paper`} checked={draft.requiresQes} onCheckedChange={(on) => void draft.change({ requiresQes: on })} />
      </div>
    </>
  );
};
