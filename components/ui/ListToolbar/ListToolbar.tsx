"use client";

import * as React from "react";
import { SearchBox, type SearchTarget } from "@/components/ui/SearchBox";
import { ArchivedToggle } from "@/components/ui/ArchivedToggle";

/** The bar above every list: search and filter on the left; archived, secondary actions and Add on the right. */
export const ListToolbar: React.FC<{
  /** `md` is the taller box of a page whose toolbar stands alone under a tab track. */
  search: { value: string; onChange: (value: string) => void; size?: "sm" | "md"; searchIn: SearchTarget };
  /** The filter control, if this list has one. Only the People table does. */
  filter?: React.ReactNode;
  /** Omit entirely for a list whose records cannot be archived. */
  archived?: {
    count: number | undefined;
    /** The count could not be read. */
    countFailed?: boolean;
    showing: boolean;
    onChange: (showArchived: boolean) => void;
    label?: string;
    icon?: React.ComponentProps<typeof ArchivedToggle>["icon"];
  };
  /** Export, column pickers, anything that is not the primary action. */
  secondary?: React.ReactNode;
  /** The `+ Add Thing` button. Always last. */
  primary?: React.ReactNode;
  className?: string;
}> = ({ search, filter, archived, secondary, primary, className }) => (
  <div className={`flex items-center justify-between gap-4 max-sm:flex-wrap max-sm:gap-y-2 ${className ?? ""}`}>
    <div className="flex min-w-0 items-center gap-2 max-sm:flex-wrap">
      <div className="shrink-0">
        <SearchBox value={search.value} onChange={search.onChange} size={search.size} searchIn={search.searchIn} />
      </div>
      {/* One line always: filters that do not fit scroll sideways in their own strip, never the page. The padding keeps
          a focus ring inside the strip's clip. */}
      {filter ? <div className="scroll-thumb -m-1 flex min-w-0 items-center overflow-x-auto p-1">{filter}</div> : null}
    </div>

    <div className="flex shrink-0 items-center gap-3 max-sm:shrink max-sm:flex-wrap">
      {archived && (
        <ArchivedToggle
          count={archived.count}
          countFailed={archived.countFailed}
          showingArchived={archived.showing}
          onChange={archived.onChange}
          label={archived.label}
          icon={archived.icon}
        />
      )}
      {secondary}
      {primary}
    </div>
  </div>
);
