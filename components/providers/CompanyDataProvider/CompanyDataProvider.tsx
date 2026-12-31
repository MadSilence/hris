"use client";

import React, { useContext } from "react";
import useSWR from "swr";
import { internalApiClient } from "@/components/clients/apiClient";
import type { Company } from "@/models/company/Company";
import { CompanyDataContext } from "./companyDataContext";

const CompanyDataProvider = ({ children }: { children: React.ReactNode }) => {
  const {
    data: company,
    error,
    isLoading,
    isValidating,
    mutate,
  } = useSWR<Company>("/api/company", () => internalApiClient.get<Company>("/company"), {
    dedupingInterval: 0,
    revalidateOnFocus: false,
  });

  const refreshCompany = async () => {
    return mutate();
  };

  const clearCompanyCache = () => {
    mutate(undefined, false);
  };

  return (
    <CompanyDataContext.Provider
      value={{
        company,
        companyId: company?.id,

        error,
        isLoading,
        isValidating,

        refreshCompany,
        clearCompanyCache,
      }}
    >
      {children}
    </CompanyDataContext.Provider>
  );
};

export function useCompanyData() {
  const context = useContext(CompanyDataContext);

  if (!context) {
    throw new Error("useCompanyData must be used inside CompanyDataProvider");
  }

  return context;
}

export default CompanyDataProvider;
