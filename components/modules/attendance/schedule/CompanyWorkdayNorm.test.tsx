import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { showSuccess } from "@/lib/errors/errorToast";
import { fallbackErrorMessage } from "@/lib/errors/errorMessages";
import { CompanyWorkdayNorm } from "./CompanyWorkdayNorm";

const mockUpdate = jest.fn();
jest.mock("@/components/auth/useAccess", () => ({ useCanAccess: () => true }));
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn() }));
jest.mock("@/components/modules/attendance/hooks", () => ({ useInvalidateAttendance: () => jest.fn() }));
jest.mock("@/components/modules/settings/modules/general/companyProfile/hooks/useCompanySettings", () => ({
  useCompanySettings: () => ({ data: { dailyNormMinutes: 480, workdayStartMinutes: 540, version: 1 }, isLoading: false, error: null }),
  useUpdateCompanySettings: () => ({ isPending: false, mutateAsync: mockUpdate }),
}));

const start = () => screen.getByLabelText("Workday starts at");
const save = () => fireEvent.click(screen.getByRole("button", { name: "Save" }));

beforeEach(() => jest.clearAllMocks());

it.each(["", "25:00", "soon"])("refuses %p as a start and saves nothing", (typed) => {
  render(<CompanyWorkdayNorm />);
  fireEvent.change(start(), { target: { value: typed } });
  save();
  expect(screen.getByRole("alert")).toHaveTextContent("Enter a start time, for example 9:00.");
  expect(mockUpdate).not.toHaveBeenCalled();
  expect(showSuccess).not.toHaveBeenCalled();
});

it("saves a start that is a time", async () => {
  render(<CompanyWorkdayNorm />);
  fireEvent.change(start(), { target: { value: "8:30" } });
  save();
  await waitFor(() => expect(mockUpdate).toHaveBeenCalledWith(expect.objectContaining({ workdayStartMinutes: 510 })));
});

it("words a failure of the code for a person", async () => {
  mockUpdate.mockRejectedValueOnce(new TypeError("x is undefined"));
  render(<CompanyWorkdayNorm />);
  fireEvent.change(start(), { target: { value: "8:30" } });
  save();
  expect(await screen.findByText(fallbackErrorMessage())).toBeInTheDocument();
});
