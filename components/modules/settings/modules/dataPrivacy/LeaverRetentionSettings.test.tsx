import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { LeaverRetentionSettings } from "./LeaverRetentionSettings";
import { setRetentionYearsAction } from "./actions/leaverRetentionActions";

let mockRights: string[] = [];
const mockSettings = { years: 7, dueCount: 3, version: "v1" };
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }), usePathname: () => "/settings/people/data-privacy" }));
jest.mock("@/components/auth/useAccess", () => ({
  useCanAccess: (resource: string, action: string) => mockRights.includes(`${resource} ${action}`),
}));
jest.mock("./hooks/useLeaverRetention", () => ({
  useRetentionSettings: () => ({ data: mockSettings, error: null, refetch: jest.fn() }),
  useInvalidateLeaverRetention: () => jest.fn(async () => undefined),
}));
jest.mock("./actions/leaverRetentionActions", () => ({ setRetentionYearsAction: jest.fn() }));

describe("LeaverRetentionSettings", () => {
  beforeEach(() => {
    mockRights = ["SETTINGS.GENERAL EDIT", "PEOPLE.PROFILE MANAGE"];
    (setRetentionYearsAction as jest.Mock).mockReset().mockResolvedValue({ status: "SUCCESS", data: mockSettings });
  });

  it("marks a wrong number of years and saves nothing", () => {
    render(<LeaverRetentionSettings />);
    fireEvent.change(screen.getByLabelText("Keep their files for"), { target: { value: "0" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(screen.getByText("Enter a number of years from 1 to 100.")).toBeInTheDocument();
    expect(screen.getByText("Fix the field marked in red.")).toBeInTheDocument();
    expect(setRetentionYearsAction).not.toHaveBeenCalled();
  });

  it("saves the years over the version they were read at", async () => {
    render(<LeaverRetentionSettings />);
    fireEvent.change(screen.getByLabelText("Keep their files for"), { target: { value: "10" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(setRetentionYearsAction).toHaveBeenCalledWith(10, "v1"));
  });

  it("is words alone for a reader who may not change it, and the count stays with those who may erase", () => {
    mockRights = [];
    render(<LeaverRetentionSettings />);
    expect(screen.getByText("7 years after the last day")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Save" })).not.toBeInTheDocument();
    expect(screen.queryByText(/due for erasure/)).not.toBeInTheDocument();
  });
});
