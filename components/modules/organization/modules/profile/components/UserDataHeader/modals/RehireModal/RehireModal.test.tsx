import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { User } from "@/models/user/User";
import { initialRehireValues, RehireModal, toRehirePayload } from "./RehireModal";

jest.mock("@/components/providers/AppDataProvider", () => ({
  useAppDataContext: () => ({ internalApiClient: { get: jest.fn(() => new Promise(() => undefined)) } }),
}));

const leaver = {
  id: "u1",
  firstName: "Oliver",
  lastName: "Hill",
  status: "ARCHIVED",
  employmentType: "FULL_TIME",
  jobId: "j1",
  legalEntity: { id: "le1", name: "Acme Ltd" },
  department: { id: "d1", name: "Product" },
  teams: [{ id: "t1", name: "Design" }, { id: "t2", name: "Research" }],
  office: { id: "o1", name: "London" },
  manager: { id: "m1", name: "Mary Johnson" },
} as unknown as User;

const open = (onSubmitAction = jest.fn(async () => ({ message: null }))) => {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RehireModal isOpen user={leaver} firstName="Oliver" onCloseAction={jest.fn()} onSubmitAction={onSubmitAction} />
    </QueryClientProvider>,
  );
  return onSubmitAction;
};

describe("RehireModal", () => {
  it("asks for a start date and sends nothing without one", async () => {
    const submit = open();
    fireEvent.click(screen.getByRole("button", { name: "Re-hire" }));
    expect(await screen.findByText("Pick a start date.")).toBeInTheDocument();
    expect(submit).not.toHaveBeenCalled();
  });

  it("opens with the last employment and no start date", () => {
    expect(initialRehireValues(leaver)).toEqual({
      startDate: "",
      probationEnd: "",
      employmentType: "FULL_TIME",
      legalEntityId: "le1",
      jobId: "j1",
      departmentId: "d1",
      teamId: "t1",
      officeId: "o1",
      manager: { id: "m1", firstName: "Mary Johnson", avatarUrl: undefined },
    });
  });

  it("sends a cleared field as not set", () => {
    const payload = toRehirePayload({ ...initialRehireValues(leaver), startDate: "2027-01-04", officeId: null, manager: null });
    expect(payload).toMatchObject({ startDate: "2027-01-04", probationEnd: null, officeId: null, managerId: null, teamId: "t1" });
  });

  it("names the person in the title", async () => {
    open();
    await waitFor(() => expect(screen.getByText("Re-hire Oliver")).toBeInTheDocument());
  });
});
