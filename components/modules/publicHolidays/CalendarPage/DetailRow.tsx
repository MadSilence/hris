import type { FC, ReactNode } from "react";
import { FieldError } from "@/components/desact/field-error";

/** One row of a section: its name on the left, its value or field on the right, a hint across both. */
export const DetailRow: FC<{
  label: string;
  htmlFor?: string;
  labelId?: string;
  error?: string | null;
  hint?: ReactNode;
  children: ReactNode;
}> = ({ label, htmlFor, labelId, error, hint, children }) => {
  const Label = htmlFor ? "label" : "span";
  return (
    <div className="border-t border-divider pt-3 first:border-t-0 first:pt-0">
      <div className="grid gap-x-8 gap-y-2 @min-[640px]/page:grid-cols-[170px_minmax(0,1fr)]">
        <Label htmlFor={htmlFor} id={labelId} className="py-2 text-body font-medium text-primary">{label}</Label>
        <div className="min-w-0">
          {children}
          {error && <FieldError>{error}</FieldError>}
        </div>
      </div>
      {hint && <div className="mt-2 flex flex-col text-hint text-tertiary">{hint}</div>}
    </div>
  );
};
