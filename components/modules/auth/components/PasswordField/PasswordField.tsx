"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ViewIcon, ViewOffIcon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { RequiredLabel } from "@/components/ui/RequiredLabel";
import { cn } from "@/lib/cn";
import { FieldError } from "@/components/desact/field-error";

/**
 * One password field with the eye and no "Confirm": the eye is how a person checks what they typed. `aside` sits on
 * the label's row ("Forgot password?" on the login).
 */
export function PasswordField({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  aside,
  autoComplete = "current-password",
  autoFocus = false,
  disabled = false,
  compact = false,
  invalid = false,
  describedBy,
  required = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string | null;
  hint?: string;
  aside?: React.ReactNode;
  autoComplete?: "current-password" | "new-password";
  autoFocus?: boolean;
  disabled?: boolean;
  /** The product's own field height, for a window inside the app; the login pages are taller. */
  compact?: boolean;
  /** Marked wrong with no words of its own: the line `describedBy` names says why. */
  invalid?: boolean;
  describedBy?: string;
  /** Stars the label. A sign-in screen leaves it out: everything there has to be filled. */
  required?: boolean;
}) {
  const t = useTranslations("auth");
  const [shown, setShown] = React.useState(false);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <RequiredLabel htmlFor={id} required={required}>{label}</RequiredLabel>
        {aside}
      </div>
      <div className="relative">
        <Input
          id={id}
          type={shown ? "text" : "password"}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.currentTarget.value)}
          aria-invalid={Boolean(error) || invalid}
          aria-describedby={hint ? `${id}-hint` : describedBy}
          className={compact ? "h-9 pr-9" : "h-11 pr-11"}
          autoFocus={autoFocus}
          disabled={disabled}
        />
        <button
          type="button"
          onClick={() => setShown((v) => !v)}
          aria-label={shown ? t("fields.hidePassword") : t("fields.showPassword")}
          aria-pressed={shown}
          className={cn("absolute inset-y-0 my-auto flex items-center justify-center rounded-control text-tertiary hover:text-primary", compact ? "right-0.5 size-8" : "right-1 size-9")}
        >
          <Icon icon={shown ? ViewOffIcon : ViewIcon} size={compact ? "sm" : "md"} />
        </button>
      </div>
      {error ? (
        <FieldError>{error}</FieldError>
      ) : (
        hint && <p id={`${id}-hint`} className="text-hint text-tertiary">{hint}</p>
      )}
    </div>
  );
}
