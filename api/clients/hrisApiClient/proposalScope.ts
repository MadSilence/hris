import { AsyncLocalStorage } from "node:async_hooks";

/**
 * The proposal a write applies, for one call chain. `hrisApiClient` sends it as a header; Java believes it only while
 * that proposal is this person's and being applied, and then journals the write as coming through its door.
 */
const scope = new AsyncLocalStorage<string>();

export const PROPOSAL_HEADER = "X-Hris-Proposal";

export const withProposal = <T>(id: string, run: () => Promise<T>): Promise<T> => scope.run(id, run);

export const scopedProposal = (): string | undefined => scope.getStore();
