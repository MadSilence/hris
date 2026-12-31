import * as React from "react";

/** A fact on a card: a Mist pill, an optional icon before it. */
export const FactChip: React.FC<{ icon?: React.ReactNode; children: React.ReactNode }> = ({ icon, children }) => (
  <span className="inline-flex h-6 items-center gap-1 rounded-pill bg-mist px-2.5 text-hint text-secondary">
    {icon}
    {children}
  </span>
);
