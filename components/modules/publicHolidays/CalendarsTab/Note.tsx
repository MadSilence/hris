import type { FC, ReactNode } from "react";
import { Calendar03Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";

/** A line of the list that explains it. */
export const Note: FC<{ action?: ReactNode; children: ReactNode }> = ({ action, children }) => (
  <li className="flex items-center gap-3 border-t border-divider bg-accent-subtle px-[34px] py-[18px] text-body text-primary first:border-t-0">
    <Icon icon={Calendar03Icon} className="size-[18px] shrink-0 text-accent-text" />
    <span className="min-w-0 flex-1">{children}</span>
    {action}
  </li>
);
