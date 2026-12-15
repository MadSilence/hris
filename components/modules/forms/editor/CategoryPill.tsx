"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";
import { ArrowDownIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/desact/dropdown-menu";
import { Icon } from "@/components/desact/icon";
import { FORM_CATEGORIES, type FormCategory } from "@/models/forms";

/**
 * The form's category beside its name. "No category" is only where a form starts: once one is picked the menu offers
 * the six, so a form never goes back to having none.
 */
export function CategoryPill({
  value,
  readOnly,
  onChange,
}: {
  value: FormCategory | null;
  readOnly: boolean;
  onChange: (category: FormCategory) => void;
}) {
  const t = useTranslations("forms");
  const label = value ? t(`category.${value}`) : t("category.NONE");
  const pill =
    "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-pill border border-field bg-card px-2.5 text-label text-secondary";
  if (readOnly) return <span className={pill}>{label}</span>;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" data-test="form-category" className={cn(pill, "hover:text-primary focus-visible:shadow-focus focus-visible:outline-none")}>
          {label}
          <Icon icon={ArrowDownIcon} size="sm" className="size-3.5" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-48">
        {FORM_CATEGORIES.map((c) => (
          <DropdownMenuItem key={c} onSelect={() => c !== value && onChange(c)} className="justify-between">
            {t(`category.${c}`)}
            {c === value && <Icon icon={Tick02Icon} size="sm" className="text-accent-text" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
