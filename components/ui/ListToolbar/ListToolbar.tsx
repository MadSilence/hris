"use client";

import * as React from "react";
import { SearchBox } from "@/components/ui/SearchBox";
import { ArchivedToggle } from "@/components/ui/ArchivedToggle";

/** The bar above every list: search and filter on the left; archived, secondary actions and Add on the right. */
export const ListToolbar: React.FC<{
  search: { value: string; onChange: (value: string) => void };
  /** The filter control, if this list has one. Only the People table does. */
  filter?: React.ReactNode;
  /** Omit entirely for a list whose records cannot be archived. */
  archived?: { count: number; showing: boolean; onChange: (showArchived: boolean) => void };
  /** Export, column pickers, anything that is not the primary action. */
  secondary?: React.ReactNode;
  /** The `+ Add Thing` button. Always last. */
  primary?: React.ReactNode;
  className?: string;
}> = ({ search, filter, archived, secondary, primary, className }) => (
  <div className={`flex items-center justify-between gap-4 ${className ?? ""}`}>
    <div className="flex items-center gap-2">
      <SearchBox value={search.value} onChange={search.onChange} />
      {filter}
    </div>

    <div className="flex items-center gap-3">
      {archived && (
        <ArchivedToggle
          count={archived.count}
          showingArchived={archived.showing}
          onChange={archived.onChange}
        />
      )}
      {secondary}
      {primary}
    </div>
  </div>
);
