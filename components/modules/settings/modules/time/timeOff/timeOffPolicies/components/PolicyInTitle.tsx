import type { FC, ReactNode } from "react";
import { PolicyMarker } from "@/components/ui/PolicyMarker";

/** A policy named in a dialog's title: its colour right before its name. */
export const PolicyInTitle: FC<{ color: string; children: ReactNode }> = ({ color, children }) => (
  <span className="whitespace-normal">
    <PolicyMarker color={color} className="mr-1.5 align-[-2px]" />
    {children}
  </span>
);
