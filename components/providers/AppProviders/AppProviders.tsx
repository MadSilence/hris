"use client";

import React from "react";
import AppDataProvider from "@/components/providers/AppDataProvider/AppDataProvider";
import type { PublicEnvironmentConfig } from "@/config/env.types";
import QueryClientProviderWrapper from "@/components/providers/QueryClientProviderWrapper/QueryClientProviderWrapper";
import { TooltipProvider } from "@/components/desact/tooltip";

type AppProvidersProps = {
  env: PublicEnvironmentConfig;
  children: React.ReactNode;
};

const AppProviders: React.FC<AppProvidersProps> = ({ env, children }) => {
  return (
    <AppDataProvider env={env}>
      <QueryClientProviderWrapper>
        {/* One provider for every tooltip, so moving from one to the next shows it without a second delay. */}
        <TooltipProvider>
          {children}
        </TooltipProvider>
      </QueryClientProviderWrapper>
    </AppDataProvider>
  );
};

export default AppProviders;
