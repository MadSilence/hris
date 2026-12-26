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
    <div className="border-t border-divider pt-3 not-first:-mt-1 first:border-t-0 first:pt-0">
      <div className="grid items-center gap-x-5 gap-y-2 @min-[640px]/page:grid-cols-[minmax(0,1fr)_340px]">
        <Label htmlFor={htmlFor} id={labelId} className="text-record font-medium text-primary">{label}</Label>
        <div className="min-w-0">
          {children}
          {error && <FieldError>{error}</FieldError>}
        </div>
      </div>
      {hint && <div className="mt-4 flex flex-col text-hint text-tertiary">{hint}</div>}
    </div>
  );
};
