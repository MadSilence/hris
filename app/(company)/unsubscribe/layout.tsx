import React from "react";
import { AreaMessages } from "@/i18n/AreaMessages";

/** This area's message namespaces on top of the shells' (HARDENING_PLAN 5.6, `i18n/AreaMessages`). */
export default function Layout({ children }: { children: React.ReactNode }) {
  return <AreaMessages area="(company)/unsubscribe"><>{children}</></AreaMessages>;
}
