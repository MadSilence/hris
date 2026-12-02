import React from "react";
import { AreaMessages } from "@/i18n/AreaMessages";

/**
 * This area's message namespaces on top of the shells' (HARDENING_PLAN 5.6, `i18n/AreaMessages`). The title and the
 * People · Org chart tabs are each page's `OrganizationFrame`: People puts its actions in the title row, and a reader
 * without access sees the title alone (H23).
 */
export default function Layout({ children }: { children: React.ReactNode }) {
  return <AreaMessages area="(app)/organization">{children}</AreaMessages>;
}
