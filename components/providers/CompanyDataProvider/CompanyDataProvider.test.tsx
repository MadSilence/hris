import { render, screen, waitFor } from "@testing-library/react";
import CompanyDataProvider, { useCompanyData } from "./CompanyDataProvider";

const get = jest.fn();
jest.mock("@/components/clients/apiClient", () => ({ internalApiClient: { get: (path: string) => get(path) } }));

function TestConsumer() {
  const { company, companyId, isLoading } = useCompanyData();

  if (isLoading) return <div>Loading</div>;

  return (
    <div>
      <div data-test="company-id">{companyId}</div>
      <div data-test="company-name">{company?.name}</div>
    </div>
  );
}

describe("CompanyDataProvider", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    get.mockResolvedValue({ id: "company-id", name: "My Company", subdomain: "my-company", companyLogo: null });
  });

  it("loads company data and exposes it through context", async () => {
    render(
      <CompanyDataProvider>
        <TestConsumer/>
      </CompanyDataProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId("company-id")).toHaveTextContent("company-id");
    });

    expect(screen.getByTestId("company-name")).toHaveTextContent("My Company");
    // Through the shared client, which renews an expired session and keeps an error's code.
    expect(get).toHaveBeenCalledWith("/company");
  });
});
