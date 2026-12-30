import type { FC, ReactNode } from "react";
import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";

/** What an opened line of the log says changed, a row a field. */
export const DiffBox: FC<{ children: ReactNode }> = ({ children }) => (
  <dl className="m-0 flex flex-col gap-3.5 rounded-card bg-subtle px-6 py-5 text-body">{children}</dl>
);

export const DiffRow: FC<{ label: string; children: ReactNode }> = ({ label, children }) => (
  <div className="flex items-start gap-4">
    <dt className="w-40 shrink-0 text-tertiary [overflow-wrap:anywhere]">{label}</dt>
    <dd className="m-0 min-w-0 flex-1 text-primary [overflow-wrap:anywhere]">{children}</dd>
  </div>
);

/** Old, arrow, new; only the new one when there was nothing before. The marks tell a screen reader which is which. */
export const OldAndNew: FC<{ before: string | null; after: ReactNode }> = ({ before, after }) =>
  before === null ? <>{after}</> : (
    <>
      <del className="text-secondary no-underline">{before}</del>
      <Icon icon={ArrowRight02Icon} size="sm" className="mx-2.5 inline-block align-[-0.2em] text-tertiary" />
      <ins className="font-semibold text-primary no-underline">{after}</ins>
    </>
  );
