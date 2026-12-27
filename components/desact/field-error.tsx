"use client";

import * as React from "react";
import { Alert02Icon, AlertCircleIcon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";

/*
 * A field's row tells the field and its error about each other here, so whatever editor the row holds is read out with
 * what is wrong with it: the fields of the kit point at `errorId`, and the `FieldError` inside the row takes it.
 */
type FieldErrorScope = { errorId: string; shown: boolean };
const FieldErrorContext = React.createContext<FieldErrorScope | null>(null);

function FieldErrorProvider({ shown, children }: { shown: boolean; children: React.ReactNode }) {
  const errorId = React.useId();
  const scope = React.useMemo(() => ({ errorId, shown }), [errorId, shown]);
  return <FieldErrorContext.Provider value={scope}>{children}</FieldErrorContext.Provider>;
}

/** What a field is described by: its own ids, and its row's error while there is one. */
const useFieldDescription = (own?: string): string | undefined => {
  const scope = React.useContext(FieldErrorContext);
  return [own, scope?.shown ? scope.errorId : undefined].filter(Boolean).join(" ") || undefined;
};

/*
 * The sentence under a field that says how to fix it. It replaces the field's hint; the field turns red through
 * `aria-invalid`. Renders nothing without a message, so it can sit under every field.
 */
function FieldError({
  children,
  className,
  id,
  size = "field",
}: {
  children?: React.ReactNode;
  className?: string;
  id?: string;
  /** `question`: under a whole question card of a form, where the line reads at body size. */
  size?: "field" | "question";
}) {
  const scope = React.useContext(FieldErrorContext);
  if (!children) return null;
  const question = size === "question";
  return (
    <p
      id={id ?? scope?.errorId}
      role="alert"
      data-slot="field-error"
      className={cn(
        "mt-1.5 flex items-start gap-1.5",
        question ? "text-label font-normal text-danger" : "text-hint text-danger-text",
        className,
      )}
    >
      <Icon icon={question ? AlertCircleIcon : Alert02Icon} size="sm" className="mt-px shrink-0" />
      <span>{children}</span>
    </p>
  );
}

export { FieldError, FieldErrorProvider, useFieldDescription };
