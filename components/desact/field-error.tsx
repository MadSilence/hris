import * as React from "react";
import { Alert02Icon, AlertCircleIcon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";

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
  if (!children) return null;
  const question = size === "question";
  return (
    <p
      id={id}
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

export { FieldError };
