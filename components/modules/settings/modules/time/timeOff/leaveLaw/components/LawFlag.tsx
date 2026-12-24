import type { FC } from "react";
import { CountryFlag } from "@/components/ui/CountryFlag";
import { cn } from "@/lib/cn";

const SIZE = { sm: "size-5", md: "size-7", lg: "size-8", xl: "size-12" } as const;

/** A country's flag in a circle: the mark of a policy that follows its law. */
export const LawFlag: FC<{ countryCode: string; size?: keyof typeof SIZE; className?: string }> = ({ countryCode, size = "sm", className }) => (
  <span aria-hidden className={cn("inline-flex shrink-0 overflow-hidden rounded-pill border border-divider", SIZE[size], className)}>
    <CountryFlag countryCode={countryCode} className="size-full rounded-none object-cover" />
  </span>
);
