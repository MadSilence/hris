"use client";

import * as React from "react";
import { useAllowedCurrencies } from "@/components/modules/currencies/hooks";
import { CatalogOptionsSelect, type CatalogOptionsSelectProps } from "@/components/ui/CatalogOptionsSelect";

/** A value picked from one of the managed lists: a country, a language, a time zone or a currency. */
export const CatalogSelect: React.FC<CatalogOptionsSelectProps> = (props) => {
  // A currency's options are the backend's list: read once, handed to the catalogue.
  useAllowedCurrencies();
  return <CatalogOptionsSelect {...props} />;
};
