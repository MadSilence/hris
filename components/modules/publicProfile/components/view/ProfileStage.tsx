import * as React from "react";
import { cn } from "@/lib/cn";

/** The tinted stage the card sits on, with the two quiet rings behind it; `right` is About and the clock. */
export const ProfileStage: React.FC<{ card: React.ReactNode; right: React.ReactNode }> = ({ card, right }) => (
  <section
    className={cn(
      "relative mx-auto flex w-full max-w-[1320px] items-start gap-16 overflow-hidden rounded-profile-stage bg-profile-stage px-14 py-12",
      "@max-[1240px]/page:gap-10 @max-[1000px]/page:gap-8 @max-[1000px]/page:px-10",
    )}
  >
    <span aria-hidden className="pointer-events-none absolute top-[-220px] right-[-140px] size-[520px] rounded-pill border-[44px] border-accent-subtle" />
    <span aria-hidden className="pointer-events-none absolute top-[336px] right-[330px] size-[200px] rounded-pill border-[26px] border-accent-subtle" />
    {card}
    <div className="relative flex min-w-0 flex-1 flex-col gap-6 self-stretch">{right}</div>
  </section>
);

/** The four columns under the stage — in one row, nearer each other as the page narrows. */
export const ProfileColumnsRow: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="mx-auto mt-12 flex w-full max-w-[1320px] items-start gap-16 px-14 @max-[1240px]/page:gap-10 @max-[1000px]/page:gap-6 @max-[1000px]/page:px-10">
    {children}
  </div>
);

/** One column; `weight` keeps the drawn proportions (Good at the widest). */
export const ProfileColumn: React.FC<{ weight: "narrow" | "wide"; children: React.ReactNode }> = ({ weight, children }) => (
  <div className={cn("min-w-0", weight === "wide" ? "flex-[315_1_0%]" : "flex-[234_1_0%]")}>{children}</div>
);
