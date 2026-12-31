import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { ActionStatus } from "@/components/models/ActionStatus";
import { errorCodes } from "@/lib/errors/codes";
import { useCompanySettings, useUpdateCompanySettings } from "./useCompanySettings";

const get = jest.fn();
const save = jest.fn();
jest.mock("@/components/modules/settings/modules/general/companyProfile/services/companySettingsService", () => ({
  companySettingsService: { get: () => get() },
}));
jest.mock("@/components/modules/settings/modules/general/companyProfile/actions/companyActions", () => ({
  updateCompanySettingsAction: (body: unknown) => save(body),
  updateCompanyGeneralAction: jest.fn(),
}));

it("reads the settings again once a colleague saved first, so the next Save can go through", async () => {
  get.mockResolvedValueOnce({ version: 1 }).mockResolvedValue({ version: 2 });
  save.mockResolvedValue({ status: ActionStatus.ERROR, code: errorCodes.common.CONCURRENT_MODIFICATION, errorMessage: "x" });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  const { result } = renderHook(() => ({ settings: useCompanySettings(), update: useUpdateCompanySettings() }), { wrapper });
  await waitFor(() => expect(result.current.settings.data).toEqual({ version: 1 }));

  const body = { timezone: "Europe/Warsaw", workingDays: ["MONDAY"], weekStartDay: "MONDAY", version: 1 };
  await act(async () => {
    await expect(result.current.update.mutateAsync(body as never)).rejects.toBeDefined();
  });

  await waitFor(() => expect(result.current.settings.data).toEqual({ version: 2 }));
});
