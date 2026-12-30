import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { ActionStatus } from "@/components/models/ActionStatus";
import { ConnectOffer } from "./ConnectOffer";

const post = jest.fn();
const decline = jest.fn();
jest.mock("@/components/providers/AppDataProvider", () => ({ useAppDataContext: () => ({ internalApiClient: { post } }) }));
jest.mock("@/components/modules/mfa/stepUp", () => ({ withStepUp: <T,>(run: () => Promise<T>) => run() }));
jest.mock("../actions/personalSignInActions", () => ({ declineConnectOfferAction: () => decline() }));

const brand = { kind: "company" as const, name: "Acme", logoUrl: null, background: "COLOR" as const, logoColors: [] };

describe("ConnectOffer, after a forgotten password", () => {
  it("offers only the provider the company uses, and a failure comes back here", async () => {
    post.mockReturnValue(new Promise(() => {}));
    render(<ConnectOffer brand={brand} providers={["GOOGLE"]} />);

    expect(screen.queryByRole("button", { name: /Microsoft/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Google/ }));
    await waitFor(() => expect(post).toHaveBeenCalledWith("/auth/provider/person", {
      purpose: "CONNECT", provider: "GOOGLE", returnTo: "/dashboard", backTo: window.location.pathname,
    }));
  });

  it("a refusal to connect is said and can be tried again", async () => {
    post.mockRejectedValue(new Error("no"));
    render(<ConnectOffer brand={brand} providers={["GOOGLE", "MICROSOFT"]} />);
    fireEvent.click(screen.getByRole("button", { name: /Google/ }));

    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Microsoft/ })).toBeEnabled();
  });

  it("keeping the password that could not be recorded leaves the person here", async () => {
    decline.mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "No" });
    render(<ConnectOffer brand={brand} providers={["GOOGLE"]} />);
    const keep = screen.getAllByRole("button").at(-1)!;
    fireEvent.click(keep);

    await waitFor(() => expect(decline).toHaveBeenCalled());
    await waitFor(() => expect(keep).toBeEnabled());
  });
});
