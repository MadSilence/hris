import type { ReactNode } from "react";

import CurrentUserProvider from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import CompanyDataProvider from "@/components/providers/CompanyDataProvider/CompanyDataProvider";
import { Toaster } from "@/components/desact/sonner";

/**
 * The setup and the welcome, the two screens before the product. Outside `(app)` on purpose: its layout is the gate
 * that sends people here, so a screen inside it would redirect to itself. Only the providers they need, no sidebar.
 */
export default function FirstRunLayout({ children }: { children: ReactNode }) {
  return (
    <CurrentUserProvider>
      <CompanyDataProvider>
        <div className="min-h-screen bg-page">
          {children}
          <Toaster />
        </div>
      </CompanyDataProvider>
    </CurrentUserProvider>
  );
}
