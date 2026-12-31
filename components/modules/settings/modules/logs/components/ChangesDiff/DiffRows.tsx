import type { FC, ReactNode } from "react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";

/** What an opened line of the log says, a row a field. */
export const DiffRow: FC<{ label: string; children: ReactNode }> = ({ label, children }) => (
  <div className="flex items-start gap-3 border-b border-divider py-2.5">
    <dt className="w-40 shrink-0 text-secondary [overflow-wrap:anywhere]">{label}</dt>
    <dd className="m-0 min-w-0 flex-1 text-primary [overflow-wrap:anywhere]">{children}</dd>
  </div>
);

/** Old, arrow, new; only the new one when there was nothing before. The marks tell a screen reader which is which. */
export const OldAndNew: FC<{ before: string | null; after: ReactNode }> = ({ before, after }) =>
  before === null ? <>{after}</> : (
    <>
      <del className="text-tertiary line-through">{before}</del>
      <Icon icon={ArrowRight01Icon} size="sm" className="mx-3 inline-block align-[-0.2em] text-tertiary" />
      <ins className="font-medium text-primary no-underline">{after}</ins>
    </>
  );
