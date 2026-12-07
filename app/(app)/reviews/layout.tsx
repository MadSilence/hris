import React from "react";
import { AreaMessages } from "@/i18n/AreaMessages";
import { ReviewsTabsLayout } from "./ReviewsTabsLayout";

/** This area's message namespaces on top of the shells' (`i18n/AreaMessages`). */
export default function Layout({ children }: { children: React.ReactNode }) {
  return <AreaMessages area="(app)/reviews"><ReviewsTabsLayout>{children}</ReviewsTabsLayout></AreaMessages>;
}
