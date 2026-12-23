"use client";

import { useEffect, useRef, useState, type FC } from "react";
import { useTranslations } from "next-intl";
import { FieldError } from "@/components/desact/field-error";
import { cn } from "@/lib/cn";

const MOST = 200;

/**
 * A category's name as a quiet field that gets its outline under the pointer's click. Leaving it or Enter saves, Escape
 * puts the name back. `data-inline-rename` lets the window leave that Escape to the field.
 */
export const CategoryNameField: FC<{
  name: string;
  /** A new row: the field is open from the start, and leaving it empty drops the row. */
  isNew?: boolean;
  /** Resolves to the refusal to show under the field, or null when saved. */
  onSave: (name: string) => Promise<string | null>;
  onDrop?: () => void;
}> = ({ name, isNew, onSave, onDrop }) => {
  const t = useTranslations("timeOff.categories");
  const [value, setValue] = useState(name);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const saving = useRef(false);
  const cancelled = useRef(false);

  useEffect(() => setValue(name), [name]);
  useEffect(() => {
    if (isNew) input.current?.focus();
  }, [isNew]);

  const save = async () => {
    if (saving.current) return;
    if (cancelled.current) {
      cancelled.current = false;
      return;
    }
    const next = value.trim();
    if (isNew && !next) return onDrop?.();
    if (next === name) {
      setValue(name);
      return setError(null);
    }
    if (next.length < 2) return setError(t(next ? "nameShort" : "nameMissing"));
    saving.current = true;
    const refusal = await onSave(next);
    saving.current = false;
    setError(refusal);
  };

  return (
    <div className="min-w-0 flex-1">
      <input
        ref={input}
        data-inline-rename
        type="text"
        value={value}
        maxLength={MOST}
        placeholder={t("namePlaceholder")}
        aria-label={isNew ? t("newName") : t("nameOf", { name })}
        aria-invalid={Boolean(error) || undefined}
        onChange={(event) => {
          setValue(event.target.value);
          setError(null);
        }}
        onBlur={() => void save()}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.nativeEvent.isComposing) {
            event.preventDefault();
            event.currentTarget.blur();
          }
          if (event.key === "Escape") {
            cancelled.current = true;
            setValue(name);
            setError(null);
            event.currentTarget.blur();
            if (isNew) onDrop?.();
          }
        }}
        className={cn(
          "h-9 w-full truncate rounded-control border border-transparent bg-transparent px-3 text-body font-medium text-primary outline-none placeholder:font-normal placeholder:text-tertiary",
          "hover:bg-subtle focus:border-accent focus:bg-card focus:shadow-focus",
          error && "border-danger focus:border-danger",
        )}
      />
      <FieldError>{error}</FieldError>
    </div>
  );
};
