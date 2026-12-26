"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Add01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { FieldError } from "@/components/desact/field-error";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { SettingsSheet } from "@/components/modules/settings/shared/SettingsSheet";
import { cn } from "@/lib/cn";
import { messageForError } from "@/lib/errors/errorMessages";
import { useSaveJobLevels } from "./hooks/useJobCatalog";

/** Lowest first; the ones picked to begin with are what most companies use. */
const OFFERED = ["intern", "junior", "mid", "senior", "lead", "head", "cLevel"] as const;
const USUAL: readonly string[] = ["junior", "mid", "senior", "lead", "head"];

const CHIP = "flex h-9 items-center gap-1.5 rounded-pill border px-3.5 text-body font-medium outline-none focus-visible:shadow-focus";

const Step: React.FC<{ number: number; title: string; text: string; off?: boolean; children?: React.ReactNode }> = ({ number, title, text, off, children }) => (
  <section className={cn("flex gap-4 border-t border-divider px-[34px] py-7 first:border-t-0", off && "opacity-50")}>
    <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-pill bg-accent-subtle text-body font-semibold text-accent-text">
      {number}
    </span>
    <div className="min-w-0">
      <h2 className="text-record font-semibold text-primary">{title}</h2>
      <p className="mt-1 text-body text-secondary">{text}</p>
      {children}
    </div>
  </section>
);

/** A company with no levels, no families and no word on either yet. */
export const StartLevels: React.FC<{ version?: string; onSaved: () => void }> = ({ version, onSaved }) => {
  const t = useTranslations("structure.jobCatalog.start");
  const save = useSaveJobLevels();
  const [levels, setLevels] = React.useState(() =>
    OFFERED.map((key) => ({ name: t(`levels.${key}`), on: USUAL.includes(key) })));
  const [own, setOwn] = React.useState<string | null>(null);
  const [refusal, setRefusal] = React.useState<string | null>(null);

  const toggle = (name: string) => {
    setRefusal(null);
    setLevels((now) => now.map((level) => (level.name === name ? { ...level, on: !level.on } : level)));
  };
  const withOwn = () => {
    const name = own?.trim();
    if (!name) return levels;
    const same = (level: { name: string }) => level.name.toLowerCase() === name.toLowerCase();
    return levels.some(same) ? levels.map((level) => (same(level) ? { ...level, on: true } : level)) : [...levels, { name, on: true }];
  };
  const keepOwn = () => {
    setLevels(withOwn());
    setOwn(null);
  };
  const send = async (names: string[]) => {
    try {
      await save.mutateAsync({ levels: names.map((name) => ({ name })), removed: [], version });
    } catch (error) {
      setRefusal(messageForError(error));
      return;
    }
    // This page may be gone by now, once the new levels were read: a callback given to `mutate` would not run.
    onSaved();
  };
  const submit = () => {
    // A name still in its field counts: Save is one click away from it.
    const names = withOwn().filter((level) => level.on).map((level) => level.name);
    if (names.length === 0) setRefusal(t("none"));
    else void send(names);
  };

  return (
    <SettingsSheet>
      <Step number={1} title={t("levelsTitle")} text={t("levelsText")}>
        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          {levels.map((level) => (
            <button
              key={level.name}
              type="button"
              aria-pressed={level.on}
              onClick={() => toggle(level.name)}
              className={cn(CHIP, level.on ? "border-accent bg-accent-subtle text-accent-text" : "border-field text-secondary hover:bg-subtle")}
            >
              {level.name}
            </button>
          ))}
          {own === null ? (
            <button type="button" onClick={() => setOwn("")} className={cn(CHIP, "border-field text-accent-text hover:bg-subtle")}>
              <Icon icon={Add01Icon} size="sm" />
              {t("addOwn")}
            </button>
          ) : (
            <Input
              autoFocus
              value={own}
              maxLength={255}
              aria-label={t("ownName")}
              className="w-44"
              onChange={(event) => setOwn(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") { event.preventDefault(); keepOwn(); }
                if (event.key === "Escape") setOwn(null);
              }}
              onBlur={keepOwn}
            />
          )}
        </div>
        <Button type="button" variant="link" className="mt-4" disabled={save.isPending} onClick={() => void send([])}>
          {t("notUsed")}
        </Button>
      </Step>
      <Step number={2} title={t("rolesTitle")} text={t("rolesText")} off />
      <div className="flex min-h-[73px] items-center justify-end gap-4 border-t border-divider px-[34px] py-[18px]">
        {refusal && <FieldError className="mt-0 min-w-0 flex-1">{refusal}</FieldError>}
        <Button type="button" loading={save.isPending} onClick={submit}>{t("save")}</Button>
      </div>
    </SettingsSheet>
  );
};
