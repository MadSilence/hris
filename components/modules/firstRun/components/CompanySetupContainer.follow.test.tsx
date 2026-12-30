import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import type { CompanySetupDTO, SetupCountryDTO } from "@/api/modules/firstRun/dto";
import { ActionStatus } from "@/components/models/ActionStatus";
import { showActionError } from "@/lib/errors/errorToast";
import { partialMock } from "@/test/types";
import { CompanySetupContainer } from "./CompanySetupContainer";

const submit = jest.fn();
const get = jest.fn();
const client = { get: (path: string) => get(path) };

jest.mock("@/lib/errors/errorToast", () => ({ showActionError: jest.fn() }));
jest.mock("@/components/providers/AppDataProvider", () => ({ useAppDataContext: () => ({ internalApiClient: client }) }));
jest.mock("@/components/modules/firstRun/actions", () => ({ submitCompanySetupAction: (payload: unknown) => submit(payload) }));

const row = (patch: Partial<CompanySetupDTO>): CompanySetupDTO =>
  partialMock<CompanySetupDTO>({
    industry: "Education", sizeBand: "TEN_TO_50", countryCode: "PL", dataset: "EMPTY", seededPeople: 0,
    step: null, stepCode: null, completedAt: null, ...patch,
  });
const failed = row({ status: "FAILED", stepCode: "HOLIDAYS" });
const countries: SetupCountryDTO[] = [{ code: "PL", name: "Poland", timezone: "Europe/Warsaw", weekStartDay: "MONDAY" }];

/** What `GET /company-setup` answers with now. */
let stored: CompanySetupDTO;
let queryClient: QueryClient;

const showFailedForm = async () => {
  render(
    <QueryClientProvider client={queryClient}>
      <CompanySetupContainer companyName="Acme" />
    </QueryClientProvider>,
  );
  await screen.findByText(/The last attempt stopped/);
};
const tryAgain = () => fireEvent.click(screen.getByRole("button", { name: "Set up my company" }));
const building = () => screen.queryByRole("heading", { name: "Setting up your company" });

/** The screen follows the stored row, through the real query cache. */
describe("CompanySetupContainer, following the run", () => {
  beforeEach(() => {
    queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    stored = failed;
    get.mockImplementation(async (path: string) => (path === "/company-setup" ? stored : countries));
  });

  afterEach(() => queryClient.clear());

  it("a retry that fails before it is first asked about comes back to the form", async () => {
    submit.mockResolvedValue({ status: ActionStatus.SUCCESS, data: row({ status: "RUNNING", stepCode: "STARTING" }) });
    await showFailedForm();
    const asked = get.mock.calls.length;

    tryAgain();

    await waitFor(() => expect(get.mock.calls.length).toBeGreaterThan(asked));
    await waitFor(() => expect(screen.getByRole("button", { name: "Set up my company" })).toBeEnabled());
    expect(building()).not.toBeInTheDocument();
    expect(screen.getByText(/The last attempt stopped/)).toBeInTheDocument();
  });

  it("a retry shows the wait at once and asks until the run ends", async () => {
    let answer: (value: CompanySetupDTO) => void = () => undefined;
    submit.mockResolvedValue({ status: ActionStatus.SUCCESS, data: row({ status: "RUNNING", stepCode: "STARTING" }) });
    await showFailedForm();
    get.mockImplementation(() => new Promise<CompanySetupDTO>((resolve) => { answer = resolve; }));

    tryAgain();

    await waitFor(() => expect(building()).toBeInTheDocument());
    await act(async () => answer(row({ status: "RUNNING", stepCode: "HOLIDAYS" })));
    const asked = get.mock.calls.length;
    await waitFor(() => expect(get.mock.calls.length).toBeGreaterThan(asked), { timeout: 3000 });
    await act(async () => answer(failed));
    expect(await screen.findByText(/The last attempt stopped/)).toBeInTheDocument();
  });

  it("refused because another window started it, follows that run and reports nothing", async () => {
    submit.mockResolvedValue({ status: ActionStatus.ERROR, code: "CST0002", errorMessage: "Running" });
    await showFailedForm();
    stored = row({ status: "RUNNING", stepCode: "HOLIDAYS" });

    tryAgain();

    await waitFor(() => expect(building()).toBeInTheDocument());
    expect(showActionError).not.toHaveBeenCalled();
  });

  it("refused because another window finished it, reads the finished row and reports nothing", async () => {
    submit.mockResolvedValue({ status: ActionStatus.ERROR, code: "CST0001", errorMessage: "Already set up" });
    await showFailedForm();
    stored = row({ status: "COMPLETED" });

    tryAgain();

    await waitFor(() => expect(queryClient.getQueryData<CompanySetupDTO>(["COMPANY_SETUP"])?.status).toBe("COMPLETED"));
    expect(showActionError).not.toHaveBeenCalled();
  });

  it("any other refusal is said, and the row is read again", async () => {
    submit.mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "No answer" });
    await showFailedForm();
    stored = row({ status: "RUNNING", stepCode: "HOLIDAYS" });

    tryAgain();

    await waitFor(() => expect(building()).toBeInTheDocument());
    expect(showActionError).toHaveBeenCalledTimes(1);
  });
});
