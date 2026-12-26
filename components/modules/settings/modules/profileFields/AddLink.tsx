import * as React from "react";
import { Add01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";

export const AddLink: React.FC<{ label: string; onClick: () => void}> = ({
  label,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    className="inline-flex w-fit items-center gap-1.5 rounded-control text-body font-medium text-accent-text outline-none hover:underline focus-visible:shadow-focus"
  >
    <Icon icon={Add01Icon} size="sm" />
    {label}
  </button>
);
