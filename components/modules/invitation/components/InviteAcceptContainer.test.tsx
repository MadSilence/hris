import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { InviteAcceptContainer } from "./InviteAcceptContainer";

const acceptInvite = jest.fn();
jest.mock("@/components/modules/auth/hooks/useAuthService", () => ({ useAuthService: () => ({ acceptInvite }) }));

const show = (providers: ("GOOGLE" | "MICROSOFT")[] = []) =>
  render(
    <InviteAcceptContainer brand={{ kind: "company", name: "Acme" }} token="t" firstName="Anna" email="anna@acme.test" ssoProvider={null} providers={providers} />,
  );
const join = (password: string) => {
  fireEvent.change(screen.getByLabelText(/^create a password/i), { target: { value: password } });
  fireEvent.click(screen.getByRole("button", { name: "Join Acme" }));
};

describe("joining from an invitation", () => {
  it("asks for twelve characters and nothing else: the hint turns into the error, in the same words", async () => {
    acceptInvite.mockReturnValue(new Promise(() => {}));
    show();
    expect(screen.getByText("Use at least 12 characters")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

    join("elevenchars");
    expect(screen.getByRole("alert")).toHaveTextContent("Use at least 12 characters");
    expect(acceptInvite).not.toHaveBeenCalled();

    join("twelve chars");
    await waitFor(() => expect(acceptInvite).toHaveBeenCalledWith("t", "twelve chars"));
  });

  it("shows only the provider the company uses", () => {
    show(["GOOGLE"]);
    expect(screen.getByRole("link", { name: "Continue with Google" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Continue with Microsoft" })).not.toBeInTheDocument();
  });
});
