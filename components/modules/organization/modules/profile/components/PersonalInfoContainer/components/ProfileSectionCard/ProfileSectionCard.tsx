import * as React from "react";

type Props = {
  title: string;
  /** The pencil, or Cancel while this group is being edited. Lives in the header bar. */
  actions?: React.ReactNode;
  children: React.ReactNode;
};

/**
 * One block of the profile, shaped like a group on the attribute settings page: both list fields, grouped, so a
 * group reads as a group in both places.
 */
export const ProfileSectionCard: React.FC<Props> = ({ title, actions, children }) => (
  <div>
    <div className="flex min-h-[44px] items-center justify-between gap-3 rounded-control bg-subtle px-4 py-2.5">
      <h2 className="text-body font-semibold text-secondary">{title}</h2>

      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>

    <div className="px-4">{children}</div>
  </div>
);
