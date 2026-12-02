import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type PageTitleProps = {
  children: ReactNode;
  className?: string;
};

/**
 * The title of a sidebar (top-level) page — Home's greeting aside: 32/40 600 Inter Tight −0.02em (RULES-2026-11-30;
 * `technical_documentation/ui/DESIGN_SYSTEM.md` § 7). It starts 32 from the top: the shell's own top inset
 * (`--page-padding-y`, PM1), so no margin of its own. Settings headers, sub-pages and dialogs keep `text-page-title`
 * (24/32). A tab row under it sits 28 below.
 */
export default function PageTitle({ children, className }: PageTitleProps) {
  return <h1 className={cn("text-page-title-lg text-primary", className)}>{children}</h1>;
}
