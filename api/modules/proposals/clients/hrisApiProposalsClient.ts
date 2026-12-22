import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { ProposalDTO, ProposalPreview, ProposalStatus } from "../dto";

/** The proposals endpoint's URLs. No logic. */
export class HrisApiProposalsClient {
  propose = (operation: string, args: Record<string, unknown>, preview: ProposalPreview) =>
    hrisApiClient.post<ProposalDTO>("/proposals", { operation, args, preview });

  get = (id: string) => hrisApiClient.get<ProposalDTO>(`/proposals/${id}`);

  claim = (id: string) => hrisApiClient.post<ProposalDTO>(`/proposals/${id}/claim`);

  result = (id: string, outcome: Extract<ProposalStatus, "APPLIED" | "FAILED" | "STALE" | "PROPOSED">, errorCode: string | null, result: unknown) =>
    hrisApiClient.post<ProposalDTO>(`/proposals/${id}/result`, { outcome, errorCode, result: result ?? null });

  dismiss = (id: string) => hrisApiClient.post<ProposalDTO>(`/proposals/${id}/dismiss`);
}

export const hrisApiProposalsClient = new HrisApiProposalsClient();
