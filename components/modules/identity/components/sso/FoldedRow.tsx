"use client";

import * as React from "react";
import { ArrowDown01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Icon, type IconSvgElement } from "@/components/desact/icon";

/** A technical part of the connection: one line of how it stands, opened in place. */
export const FoldedRow: React.FC<{
  icon: IconSvgElement;
  title: string;
  line?: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}> = ({ icon, title, line, open, onToggle, children }) => {
  const id = React.useId();
  return (
    <section aria-labelledby={id} className="border-b border-divider last:border-b-0">
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="flex w-full cursor-pointer items-center gap-4 px-[34px] py-5 text-left outline-none focus-visible:shadow-focus"
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-pill bg-accent-subtle text-accent-text">
          <Icon icon={icon} size="md" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span id={id} className="text-settings-search font-semibold text-primary">{title}</span>
          {line && <span className="truncate text-body text-secondary">{line}</span>}
        </span>
        <Icon icon={open ? ArrowDown01Icon : ArrowRight01Icon} className="size-[18px] text-tertiary" />
      </button>
      {open && <div className="flex min-w-0 flex-col gap-4 pr-[34px] pb-7 pl-[90px] max-sm:pl-[34px]">{children}</div>}
    </section>
  );
};
