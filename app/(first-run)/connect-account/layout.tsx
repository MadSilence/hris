import React from "react";
import { AreaMessages } from "@/i18n/AreaMessages";

/** This area's message namespaces on top of the shells' (`i18n/AreaMessages`). */
export default function Layout({ children }: { children: React.ReactNode }) {
  return <AreaMessages area="(first-run)/connect-account"><>{children}</></AreaMessages>;
}
