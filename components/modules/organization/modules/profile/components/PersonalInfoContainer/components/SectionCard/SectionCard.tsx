import * as React from "react";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { FieldMark, FormMarks } from "@/components/ui/RequiredLabel";
import { cn } from "@/lib/cn";
import { FieldErrorProvider } from "@/components/desact/field-error";

/**
 * One section of a person's record: a header band in the company's tint with the section's icon and name, then its
 * rows. `action` sits at the band's right end (Bank details' eye); `footer` runs the card's full width under the rows.
 */
export const SectionCard = React.forwardRef<
  HTMLElement,
  {
    title: string;
    icon: IconSvgElement;
    action?: React.ReactNode;
    children: React.ReactNode;
    footer?: React.ReactNode;
    sectionId?: string;
  }
>(({ title, icon, action, children, footer, sectionId }, ref) => (
  <section
    ref={ref}
    data-group-id={sectionId}
    aria-label={title}
    className="overflow-hidden rounded-record border border-divider bg-card shadow-raised"
  >
    <header className="record-band flex min-h-[68px] items-center gap-3 px-7 py-4 max-sm:flex-wrap">
      <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-record-tile bg-card text-accent-text shadow-card">
        <Icon icon={icon} className="size-[18px]" />
      </span>
      <h2 className="min-w-min max-w-full flex-1 break-words font-heading text-record-title text-primary">{title}</h2>
      {action}
    </header>
    <div className="px-7 pb-3.5 pt-3"><FormMarks>{children}</FormMarks></div>
    {footer}
  </section>
));
SectionCard.displayName = "SectionCard";

/** The thin line between the groups of a section; a section a company made has none. */
export const SectionGroupLine = () => <div aria-hidden className="my-2 h-px bg-divider" />;

export type RecordRowState = "view" | "edit" | "absent" | "note";

/**
 * A row of a record: the label in a 210 column, the value beside it. `absent` is an empty field for someone who may
 * only look — the name alone, paler and lower, nothing after it. Long values wrap and the label stays at the top.
 */
export const RecordRow: React.FC<{
  label: string;
  state?: RecordRowState;
  required?: boolean;
  /** Ties the row to its field, for "Add" to focus it and Save to find the first wrong one. */
  fieldId?: string;
  invalid?: boolean;
  children?: React.ReactNode;
}> = ({ label, state = "view", required = false, fieldId, invalid = false, children }) => {
  // A quiet line under the rows above it, in the value column: what the edit means, not a field.
  if (state === "note") {
    return (
      <div className="grid grid-cols-[210px_minmax(0,1fr)] gap-4 pb-2 text-label text-tertiary @max-[900px]/page:grid-cols-[minmax(7rem,40%)_minmax(0,1fr)]">
        <span aria-hidden>{label}</span>
        <span className="min-w-0 [overflow-wrap:anywhere]">{children}</span>
      </div>
    );
  }
  if (state === "absent") {
    return (
      <div data-record-field={fieldId} className="grid min-h-[30px] grid-cols-[210px_minmax(0,1fr)] items-center gap-4 text-record text-tertiary @max-[900px]/page:grid-cols-[minmax(7rem,40%)_minmax(0,1fr)]">
        <span className="[overflow-wrap:anywhere]">{label}</span>
      </div>
    );
  }
  const editing = state === "edit";
  return (
    <div
      data-record-field={fieldId}
      data-record-error={invalid ? "true" : undefined}
      className={cn(
        "grid grid-cols-[210px_minmax(0,1fr)] items-start gap-4 text-record @max-[900px]/page:grid-cols-[minmax(7rem,40%)_minmax(0,1fr)]",
        editing ? "min-h-14 py-2" : "min-h-11",
      )}
    >
      <span className={cn("text-secondary [overflow-wrap:anywhere]", editing ? "pt-[9px]" : "py-[11px]")}>
        {label}
        {editing && <FieldMark required={required} className="ml-2" />}
      </span>
      {editing ? (
        <div className="record-fields min-w-0 font-normal text-primary [overflow-wrap:anywhere]">
          <FieldErrorProvider shown={invalid}>{children}</FieldErrorProvider>
        </div>
      ) : (
        <div className="min-w-0 py-[11px] font-medium text-primary [overflow-wrap:anywhere]">{children}</div>
      )}
    </div>
  );
};
