import * as React from "react";
import { cn } from "@/lib/cn";

/** Whose page a guest is on: the company's name and logo, nothing of the app around it. */
export type GuestBrand = { companyName: string | null; logoUrl?: string | null };

/**
 * The company's band on its pages for people without an account — a document to sign, a report's public link: its
 * colour, logo and name; `trailing` on the right ("Signing as …"). `compact` on a phone.
 */
export function CompanyBand({ brand, trailing, compact }: { brand: GuestBrand; trailing?: string | null; compact?: boolean }) {
  const name = brand.companyName ?? "";
  return (
    <div className={cn("flex shrink-0 items-center gap-2.5 bg-accent text-on-accent", compact ? "h-[52px] px-4" : "h-16 px-8")}>
      <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-control bg-card text-label text-accent-text">
        {brand.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- the company's own logo, any size
          <img src={brand.logoUrl} alt="" className="size-full object-contain" />
        ) : (
          name.slice(0, 1).toUpperCase()
        )}
      </span>
      <span className="min-w-0 flex-1 truncate text-card-title">{name}</span>
      {trailing && <span className="shrink-0 truncate text-label font-normal opacity-80">{trailing}</span>}
    </div>
  );
}

/** "… noddo" at the foot of a guest page: one line, centred, the wordmark always the image, never the word. */
export function GuestFooter({ label }: { label: string }) {
  return (
    <footer className="flex h-11 shrink-0 items-center justify-center gap-[5px] text-hint text-tertiary">
      <span>{label}</span>
      {/* eslint-disable-next-line @next/next/no-img-element -- the wordmark is an image, never typed */}
      <img src="/email/noddo-ink.png" alt="noddo" height={15} className="relative -top-px h-[15px] w-auto opacity-70" />
    </footer>
  );
}
