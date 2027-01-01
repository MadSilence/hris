import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { ActionStatus } from "@/components/models/ActionStatus";
import { internalApiClient } from "@/components/clients/apiClient";
import { showActionError } from "@/lib/errors/errorToast";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import { timeOffDecisionQueryKey } from "./requestQuery";
import { errorCodes } from "@/lib/errors/codes";
import { TIME_OFF_QUERY_KEY } from "@/components/modules/timeOff/utils";
import { useApproveLeave } from "./useApproveLeave";

jest.mock("@/components/clients/apiClient", () => ({ internalApiClient: { get: jest.fn() } }));
jest.mock("@/lib/feedback/holdWithUndo", () => ({ holdWithUndo: jest.fn() }));
jest.mock("@/lib/errors/errorToast", () => ({ showActionError: jest.fn() }));

const hold = jest.mocked(holdWithUndo);
const approval = { requestId: "r1", version: 2, acceptShortBalance: false, acceptRuleBreaks: false };

const setup = () => {
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  return { client, approve: renderHook(() => useApproveLeave(), { wrapper }).result.current };
};

const refuse = (code: string) =>
  hold.mockImplementationOnce(async ({ onRefused }) => {
    onRefused?.({ status: ActionStatus.ERROR, code, errorMessage: "The server's words" });
    return false;
  });

describe("useApproveLeave", () => {
  beforeEach(() => {
    hold.mockReset().mockResolvedValue(true);
    jest.mocked(showActionError).mockReset();
  });

  it("names the person on the card, by the name the screen gave or already read", async () => {
    const { client, approve } = setup();
    await approve({ ...approval, name: "Min-jun" });
    expect(hold.mock.calls[0][0].message).toBe("You approved Min-jun’s time off");
    await approve(approval);
    expect(hold.mock.calls[1][0].message).toBe("Time off approved");
    client.setQueryData(timeOffDecisionQueryKey("r1"), { requesterGivenName: "Kanya" });
    await approve(approval);
    expect(hold.mock.calls[2][0].message).toBe("You approved Kanya’s time off");
  });

  it("says what was already answered when somebody else decided first", async () => {
    refuse("TORQ00057");
    jest.mocked(internalApiClient.get).mockResolvedValue({ requesterGivenName: "Min-jun", request: { status: "REJECTED" } });
    const { approve } = setup();
    await act(async () => void (await approve(approval)));
    await waitFor(() =>
      expect(showActionError).toHaveBeenCalledWith(expect.objectContaining({ errorMessage: "Min-jun’s request was already declined", code: undefined })),
    );
  });

  it("keeps the server's refusal while the request still waits", async () => {
    refuse("TORQ00057");
    jest.mocked(internalApiClient.get).mockResolvedValue({ requesterGivenName: "Min-jun", request: { status: "PENDING" } });
    const { approve } = setup();
    await act(async () => void (await approve(approval)));
    await waitFor(() => expect(showActionError).toHaveBeenCalledWith(expect.objectContaining({ code: "TORQ00057" })));
  });

  it("reads the lists again after a refusal over a changed request, so the next press carries its version", async () => {
    refuse(errorCodes.timeOffRequest.REQUEST_CHANGED);
    jest.mocked(internalApiClient.get).mockResolvedValue({ requesterGivenName: "Min-jun", request: { status: "PENDING" } });
    const { client, approve } = setup();
    const list = [TIME_OFF_QUERY_KEY, "requests", "u1"];
    client.setQueryData(list, {});
    await act(async () => void (await approve(approval)));
    await waitFor(() => expect(client.getQueryState(list)?.isInvalidated).toBe(true));
  });

  it("leaves the words to a caller with a line of its own", async () => {
    refuse("X");
    const onRefused = jest.fn();
    const { approve } = setup();
    await act(async () => void (await approve(approval, { quietRefusal: true, onRefused })));
    await waitFor(() => expect(onRefused).toHaveBeenCalled());
    expect(showActionError).not.toHaveBeenCalled();
  });
});
