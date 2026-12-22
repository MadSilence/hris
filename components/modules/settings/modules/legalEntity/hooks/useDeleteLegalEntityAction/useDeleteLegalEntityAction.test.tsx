import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import { REFERENCE_OPTIONS_QK } from "@/components/hooks/useReferenceOptions";
import { deleteLegalEntityAction } from "@/components/modules/settings/modules/legalEntity/actions/deleteLegalEntityAction";
import { LEGAL_ENTITIES_QUERY_KEY } from "@/components/modules/settings/modules/legalEntity/hooks/useLegalEntity";
import { useDeleteLegalEntityAction } from "./useDeleteLegalEntityAction";

jest.mock("@/components/modules/settings/modules/legalEntity/actions/deleteLegalEntityAction", () => ({ deleteLegalEntityAction: jest.fn() }));
jest.mock("@/components/providers/AppDataProvider", () => ({ useAppDataContext: () => ({ internalApiClient: {} }) }));

const setup = () => {
  const client = new QueryClient();
  client.setQueryData([LEGAL_ENTITIES_QUERY_KEY], []);
  client.setQueryData([REFERENCE_OPTIONS_QK, "legalEntities", null], []);
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  return { client, ...renderHook(() => useDeleteLegalEntityAction(), { wrapper }) };
};

describe("useDeleteLegalEntityAction", () => {
  it("hands a refusal back as an answer with its words, not as an exception", async () => {
    (deleteLegalEntityAction as jest.Mock).mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "Not now." });
    const { result } = setup();

    let answer: unknown;
    await act(async () => {
      answer = await result.current.mutateAsync({ id: "x1" });
    });

    expect(answer).toEqual({ status: ActionStatus.ERROR, errorMessage: "Not now." });
  });

  it("has the list and the pickers read the legal entity again once it is gone", async () => {
    (deleteLegalEntityAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS });
    const { client, result } = setup();

    await act(async () => {
      await result.current.mutateAsync({ id: "x1" });
    });

    expect(client.getQueryState([LEGAL_ENTITIES_QUERY_KEY])?.isInvalidated).toBe(true);
    expect(client.getQueryState([REFERENCE_OPTIONS_QK, "legalEntities", null])?.isInvalidated).toBe(true);
  });
});
