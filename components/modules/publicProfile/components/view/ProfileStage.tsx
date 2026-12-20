import * as React from "react";
import { cn } from "@/lib/cn";

/** The tinted stage the card sits on, with the two quiet rings behind it; `right` is About and the clock. */
export const ProfileStage: React.FC<{ card: React.ReactNode; right: React.ReactNode }> = ({ card, right }) => (
  <section
    className={cn(
      "relative mx-auto flex w-full max-w-[1320px] items-start gap-16 overflow-hidden rounded-profile-stage bg-profile-stage px-14 py-12",
      "@max-[1240px]/page:gap-12 @max-[1240px]/page:px-10 @max-[1240px]/page:py-9 @max-[1000px]/page:gap-8",
    )}
  >
    <span aria-hidden className="pointer-events-none absolute top-[-220px] right-[-140px] size-[520px] rounded-pill border-[44px] border-accent-subtle" />
    <span aria-hidden className="pointer-events-none absolute top-[336px] right-[330px] size-[200px] rounded-pill border-[26px] border-accent-subtle" />
    {card}
    <div className="relative flex min-w-0 flex-1 flex-col self-stretch">{right}</div>
  </section>
);

/** The four columns under the stage — in one row, nearer each other as the page narrows. */
export const ProfileColumnsRow: React.FC<{ editing?: boolean; children: React.ReactNode }> = ({ editing = false, children }) => (
  <div
    className={cn(
      "mx-auto mt-12 flex w-full max-w-[1320px] items-start px-14 @max-[1240px]/page:mt-10 @max-[1240px]/page:gap-10 @max-[1240px]/page:px-10 @max-[1000px]/page:gap-6 @max-[1000px]/page:px-6",
      editing ? "gap-12" : "gap-16",
    )}
  >
    {children}
  </div>
);

/**
 * One column, at its drawn width and never wider: with a column missing the others stay as they are. `work` and the
 * two after it are the widths of Edit, where a language needs room for two menus and a ×.
 */
const WIDTHS = {
  narrow: "flex-[0_1_234px]",
  wide: "flex-[0_1_315px]",
  // Beside the AI panel a language and its level still need one line between them.
  speaks: "flex-[0_1_234px] @max-[1000px]/page:flex-[0_0_200px]",
  work: "flex-[0_1_201px]",
  skills: "flex-[0_1_284px]",
  languages: "flex-[0_0_379px] @max-[1240px]/page:flex-[0_1_260px]",
};

export const ProfileColumn: React.FC<{ weight: keyof typeof WIDTHS; children: React.ReactNode }> = ({ weight, children }) => (
  <div className={cn("min-w-0", WIDTHS[weight])}>{children}</div>
);
