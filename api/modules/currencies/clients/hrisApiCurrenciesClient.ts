import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { AllowedCurrency } from "@/models/currency";

/** `GET /currencies`. No logic. */
export class HrisApiCurrenciesClient {
  list = () => hrisApiClient.get<AllowedCurrency[]>("/currencies");
}

export const hrisApiCurrenciesClient = new HrisApiCurrenciesClient();
