import { hrisApiCurrenciesClient } from "@/api/modules/currencies/clients";
import type { AllowedCurrency } from "@/models/currency";

/** The seam for the list of currencies money may be written in. Nothing is filtered here — the list is Java's. */
export class HrisApiCurrenciesService {
  list = (): Promise<AllowedCurrency[]> => hrisApiCurrenciesClient.list();
}

export const hrisApiCurrenciesService = new HrisApiCurrenciesService();
