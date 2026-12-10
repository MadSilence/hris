import React from "react";
import { AreaMessages } from "@/i18n/AreaMessages";
import { ReportsWorkspace } from "@/components/modules/reports/editor";

/** This area's message namespaces on top of the shells' (`i18n/AreaMessages`); the report window, with Edit, over every page. */
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <AreaMessages area="(app)/reports">
      <ReportsWorkspace>{children}</ReportsWorkspace>
    </AreaMessages>
  );
}
