"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { FieldError, FieldErrorProvider } from "@/components/desact/field-error";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import BackLink from "@/components/layout/BackLink";
import SettingsTrail, { type SettingsTrailStep } from "@/components/layout/SettingsTrail";
import { FieldMark, FormMarks } from "@/components/ui/RequiredLabel";
import { InlineRename } from "@/components/ui/InlineRename";
import { cn } from "@/lib/cn";

/** A settings page: the trail in the corner, the title in the company colour, and the page's sheet centred under it. */
export const SettingsPage: React.FC<{
  title: string;
  /** The title renames in place: true once it is saved. */
  onRename?: (name: string) => Promise<boolean>;
  steps?: SettingsTrailStep[];
  /** Opened from a list outside the settings: the way back to it takes the trail's place. */
  back?: { href: string; label: string };
  /** Before the title: what sets this one apart — the headquarters' house. */
  mark?: React.ReactNode;
  /** After the title: its status. The name then takes a second line rather than being cut on the first. */
  after?: React.ReactNode;
  /** Centred under the title: what it is for, that it is archived. */
  under?: React.ReactNode;
  /** Beside the title's line, on the right: the page's create button. */
  action?: React.ReactNode;
  /** Under the title, `SettingsTabs`. */
  tabs?: React.ReactNode;
  children: React.ReactNode;
}> = ({ title, onRename, steps, back, mark, after, under, action, tabs, children }) => (
  <div className="flex min-h-(--page-fill-height) flex-col">
    {back ? <BackLink parent={back} className="-mt-1" /> : <SettingsTrail steps={steps} current={title} className="-mt-1" />}
    <div className="mt-5 grid min-h-12 grid-cols-[1fr_minmax(0,auto)_1fr] items-center gap-4 max-sm:grid-cols-1 max-sm:justify-items-center">
      <div className="col-start-2 flex max-w-full min-w-0 items-center gap-3 text-accent-text max-sm:col-start-1">
        {mark}
        <h1 className={cn("min-w-0 text-settings-title", after ? "line-clamp-2 break-words" : "truncate")}>
          {onRename ? <InlineRename whole name={title} onRename={onRename} className="max-w-full" /> : title}
        </h1>
        {after}
      </div>
      {action && <div className="flex items-center justify-end gap-2 max-sm:flex-wrap max-sm:justify-center">{action}</div>}
    </div>
    {under && <div className="mt-1.5 flex flex-col items-center gap-2 text-center text-body text-secondary">{under}</div>}
    {tabs && <div className="mt-5 flex justify-center">{tabs}</div>}
    <div className={cn("flex flex-1 flex-col", tabs ? "mt-5" : "mt-7")}>{children}</div>
  </div>
);

/** The page's one white card. */
export const SettingsSheet: React.FC<React.ComponentProps<"div">> = ({ className, ...props }) => (
  <FormMarks>
    <div
      {...props}
      className={cn("mx-auto w-full max-w-[920px] rounded-report border border-divider bg-card shadow-popover", className)}
    />
  </FormMarks>
);

/** A part of the sheet: its icon and name on the left, its fields on the right. */
export const SettingsSection: React.FC<{
  icon: IconSvgElement;
  title: string;
  /** Right after the title: the switch that turns the whole part on. */
  beside?: React.ReactNode;
  /** Rows across the whole column; a form's fields stop at 520. */
  wide?: boolean;
  children: React.ReactNode;
}> = ({ icon, title, beside, wide, children }) => {
  const id = React.useId();
  return (
    <section
      aria-labelledby={id}
      className={cn(
        "grid gap-x-12 gap-y-6 border-t border-divider px-[34px] py-7 first:border-t-0",
        wide ? "@min-[860px]/page:grid-cols-[260px_minmax(0,1fr)]" : "@min-[860px]/page:grid-cols-[260px_minmax(0,520px)]",
      )}
    >
      <div className="flex min-h-10 items-center gap-3 self-start">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-pill bg-accent-subtle text-accent-text">
          <Icon icon={icon} size="md" />
        </span>
        <h2 id={id} className="text-section-title text-primary">{title}</h2>
        {beside}
      </div>
      <div className="flex min-w-0 flex-col gap-4">{children}</div>
    </section>
  );
};

/** A part of the sheet that is a table: its icon and name above, the rows across the whole sheet. */
export const SettingsTableSection: React.FC<{
  icon: IconSvgElement;
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}> = ({ icon, title, action, children }) => {
  const id = React.useId();
  return (
    <section aria-labelledby={id} className="border-t border-divider pt-7">
      <div className="flex min-h-10 items-center justify-between gap-4 px-[34px] pb-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-pill bg-accent-subtle text-accent-text">
            <Icon icon={icon} size="md" />
          </span>
          <h2 id={id} className="text-section-title text-primary">{title}</h2>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
};

/** One field of a section: label, control, then the error or the hint. */
export const SettingsField: React.FC<{
  label: string;
  htmlFor?: string;
  labelId?: string;
  hint?: React.ReactNode;
  error?: string | null;
  required?: boolean;
  /** A window's one field, whose name is greyer than its title. */
  quietLabel?: boolean;
  children: React.ReactNode;
}> = ({ label, htmlFor, labelId, hint, error, required, quietLabel, children }) => (
  <div className="flex min-w-0 flex-col gap-2">
    <label htmlFor={htmlFor} id={labelId} className={cn("text-label", quietLabel ? "text-secondary" : "text-primary")}>
      {label}
      {required !== undefined && <FieldMark required={required} />}
    </label>
    <FieldErrorProvider shown={Boolean(error)}>
      {children}
      {error ? <FieldError>{error}</FieldError> : hint ? <p className="text-hint text-tertiary">{hint}</p> : null}
    </FieldErrorProvider>
  </div>
);

/** A field somebody may read and not change: its name and its value. */
export const SettingsValue: React.FC<{ label: string; value?: React.ReactNode }> = ({ label, value }) => {
  const t = useTranslations("common");
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <span className="text-label font-normal text-tertiary">{label}</span>
      <span className={cn("text-record", value ? "text-primary" : "text-tertiary")}>{value || t("values.notAdded")}</span>
    </div>
  );
};

/** The sheet while its settings are on the way. `sections`: how many fields each has. */
export const SettingsSheetSkeleton: React.FC<{ sections: number[] }> = ({ sections }) => {
  const t = useTranslations("common");
  return (
    <SettingsSheet role="status" aria-label={t("states.loadingShort")}>
      {sections.map((fields, section) => (
        <div
          key={section}
          className="grid gap-x-12 gap-y-6 border-t border-divider px-[34px] py-7 first:border-t-0 @min-[860px]/page:grid-cols-[260px_minmax(0,520px)]"
        >
          <div className="flex h-10 items-center gap-3">
            <span className="shimmer size-10 rounded-pill bg-mist" />
            <span className="shimmer h-[18px] w-36 rounded-control bg-mist" />
          </div>
          <div className="flex flex-col gap-4">
            {Array.from({ length: fields }, (_, field) => (
              <div key={field} className="flex flex-col gap-2">
                <span className="shimmer h-[18px] w-28 rounded-control bg-mist" />
                <span className="shimmer h-9 w-full rounded-control bg-mist" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </SettingsSheet>
  );
};

/** The foot of the sheet: what is saved, and Save. Always there, since a settings page never saves by itself. */
export const SettingsSaveRow: React.FC<{
  dirty: boolean;
  saving: boolean;
  /** What the server refused, in the place of the status line. */
  error?: string | null;
  /** A field is marked in red: said in the place of the status line. */
  invalid?: boolean;
  onSave: () => void;
  /** Under cards rather than at the foot of a sheet: a hairline as wide as they are, no side padding. */
  bare?: boolean;
  className?: string;
}> = ({ dirty, saving, error, invalid, onSave, bare, className }) => {
  const t = useTranslations("settings");
  const tCommon = useTranslations("common");
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-4 border-t border-divider",
        bare ? "pt-[18px]" : "min-h-[73px] px-[34px] py-[18px]",
        className,
      )}
    >
      {error && !saving ? (
        <FieldError className="mt-0 min-w-0">{error}</FieldError>
      ) : (
        <p role="status" className="min-w-0 text-label font-normal text-tertiary">
          {saving ? null : invalid ? t("saveRow.fix") : dirty ? t("saveRow.unsaved") : t("saveRow.saved")}
        </p>
      )}
      <Button type="button" onClick={onSave} loading={saving}>
        {tCommon("actions.save")}
      </Button>
    </div>
  );
};
