import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type PageTitleProps = {
  children: ReactNode;
  className?: string;
};

/**
 * The title of a sidebar (top-level) page. No margin of its own: the shell's top inset places it. Settings headers,
 * sub-pages and dialogs keep `text-page-title`.
 */
export default function PageTitle({ children, className }: PageTitleProps) {
  return <h1 className={cn("text-page-title-lg text-primary", className)}>{children}</h1>;
}
