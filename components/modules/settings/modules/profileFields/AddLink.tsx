import * as React from "react";
import { Add01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";

export const AddLink: React.FC<{ label: string; onClick: () => void; disabled?: boolean; className?: string }> = ({
  label,
  onClick,
  disabled,
  className,
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className={cn(
      "inline-flex w-fit items-center gap-1.5 rounded-control text-body font-medium text-accent-text outline-none hover:underline focus-visible:shadow-focus disabled:text-disabled",
      className,
    )}
  >
    <Icon icon={Add01Icon} size="sm" />
    {label}
  </button>
);
