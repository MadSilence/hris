import * as React from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { SignInMethodsSection } from "./SignInMethodsSection";
import type { SignInOverviewDTO } from "@/api/modules/identity/services";
import { ActionStatus } from "@/components/models/ActionStatus";
import { disconnectAccountAction, removePasswordAction, setFirstPasswordAction } from "../actions/personalSignInActions";

const get = jest.fn();
jest.mock("@/components/providers/AppDataProvider", () => ({
  useAppDataContext: () => ({ internalApiClient: { get, post: jest.fn() } }),
}));
let impersonating = false;
jest.mock("@/components/providers/ImpersonationProvider", () => ({ useImpersonationContext: () => ({ isImpersonating: impersonating }) }));
jest.mock("@/components/modules/mfa/stepUp", () => ({
  withStepUp: <T,>(run: () => Promise<T>) => run(),
  withStepUpAction: <T,>(run: () => Promise<T>) => run(),
}));
jest.mock("@/components/modules/auth/hooks/useLogoutAction", () => ({ useLogoutAction: () => ({ mutateAsync: jest.fn() }) }));
jest.mock("../actions/personalSignInActions", () => ({
  setFirstPasswordAction: jest.fn(),
  removePasswordAction: jest.fn(),
  disconnectAccountAction: jest.fn(),
}));

const show = (overview: SignInOverviewDTO, returned: React.ComponentProps<typeof SignInMethodsSection>["returned"] = null) => {
  get.mockResolvedValue(overview);
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <SignInMethodsSection returned={returned} />
    </QueryClientProvider>,
  );
};

const google = { provider: "GOOGLE" as const, email: "ada@gmail.test", connectedAt: "2026-11-01T10:00:00Z", lastUsedAt: null };

describe("SignInMethodsSection (My Preferences → Ways to log in)", () => {
  it("a password that is the only way in can be changed, never removed", async () => {
    show({ hasPassword: true, accounts: [], offered: ["GOOGLE", "MICROSOFT"], shown: ["GOOGLE", "MICROSOFT"], passwordRemovable: false });

    expect(await screen.findByRole("button", { name: "Change password" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Remove password" })).not.toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Connect" })).toHaveLength(2);
  });

  it("somebody who logs in with Google alone can set a password, and has no way to disconnect it", async () => {
    show({ hasPassword: false, accounts: [google], offered: ["GOOGLE", "MICROSOFT"], shown: ["GOOGLE", "MICROSOFT"], passwordRemovable: false });

    expect(await screen.findByRole("button", { name: "Set a password" })).toBeInTheDocument();
    expect(screen.getByText("ada@gmail.test · your only way to log in")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Disconnect" })).not.toBeInTheDocument();
  });

  it("disconnecting an account asks first, and says the password still works", async () => {
    show({ hasPassword: true, accounts: [google], offered: ["GOOGLE"], shown: ["GOOGLE"], passwordRemovable: true });

    await userEvent.click(await screen.findByRole("button", { name: "Disconnect" }));

    expect(await screen.findByText("Disconnect Google?")).toBeInTheDocument();
    expect(screen.getByText("You won’t be able to log in with ada@gmail.test. Your password still works.")).toBeInTheDocument();
    expect(disconnectAccountAction).not.toHaveBeenCalled();
  });

  it("an account the company no longer offers stays listed, can be disconnected, not connected again", async () => {
    show({ hasPassword: true, accounts: [google], offered: [], shown: [], passwordRemovable: false });

    expect(await screen.findByText("Your company has turned this way to log in off.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Connect" })).not.toBeInTheDocument();
  });

  it("offers to connect the provider the company uses, beside whatever is connected already", async () => {
    show({ hasPassword: true, accounts: [google], offered: ["GOOGLE", "MICROSOFT"], shown: ["MICROSOFT"], passwordRemovable: true });

    expect(await screen.findByText("Google")).toBeInTheDocument();
    expect(screen.getByText("Microsoft")).toBeInTheDocument();
  });

  it("a provider the company does not use is not offered", async () => {
    show({ hasPassword: true, accounts: [], offered: ["GOOGLE", "MICROSOFT"], shown: ["GOOGLE"], passwordRemovable: false });

    expect(await screen.findByText("Google")).toBeInTheDocument();
    expect(screen.queryByText("Microsoft")).not.toBeInTheDocument();
  });

  it("an account somebody else here uses says so", async () => {
    show({ hasPassword: true, accounts: [], offered: ["GOOGLE"], shown: ["GOOGLE"], passwordRemovable: false }, "inUse");

    expect(await screen.findByText("This account is already connected to someone else in this company.")).toBeInTheDocument();
  });

  it("shows nothing of a person's ways in to somebody acting as them", async () => {
    impersonating = true;
    get.mockClear();
    show({ hasPassword: true, accounts: [google], offered: ["GOOGLE"], shown: ["GOOGLE"], passwordRemovable: true });
    expect(await screen.findByText("Not shown while you act as somebody else.")).toBeInTheDocument();
    expect(screen.queryByText(/ada@gmail.test/)).not.toBeInTheDocument();
    expect(get).not.toHaveBeenCalled();
    impersonating = false;
  });

  it("removing the password asks for the current one, names the way in that stays, and shows a wrong one under the field", async () => {
    const remove = removePasswordAction as jest.MockedFunction<typeof removePasswordAction>;
    remove.mockResolvedValue({
      status: ActionStatus.ERROR,
      code: "AUTH00004",
      errorMessage: "The current password is not correct.",
      fieldErrors: { currentPassword: "The current password is not correct." },
    });
    show({ hasPassword: true, accounts: [google], offered: ["GOOGLE"], shown: ["GOOGLE"], passwordRemovable: true });

    await userEvent.click(await screen.findByRole("button", { name: "Remove password" }));
    expect(await screen.findByText("From now on you’ll log in with Google. You can set a password again anytime.")).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText(/^current password/i), "wrong one");
    await userEvent.click(screen.getAllByRole("button", { name: "Remove password" }).at(-1)!);

    expect(remove).toHaveBeenCalledWith("wrong one");
    expect(await screen.findByText("The current password is not correct.")).toBeInTheDocument();
  });

  it("a first password of eleven characters is not sent; twelve are", async () => {
    jest.mocked(setFirstPasswordAction).mockResolvedValue({ status: ActionStatus.SUCCESS });
    show({ hasPassword: false, accounts: [google], offered: ["GOOGLE"], shown: ["GOOGLE"], passwordRemovable: false });
    await userEvent.click(await screen.findByRole("button", { name: "Set a password" }));
    const dialog = within(await screen.findByRole("dialog"));
    await userEvent.type(dialog.getByLabelText(/^password/i), "elevenchars");
    await userEvent.click(dialog.getByRole("button", { name: "Set a password" }));
    expect(dialog.getByLabelText(/^password/i)).toHaveAttribute("aria-invalid", "true");
    expect(setFirstPasswordAction).not.toHaveBeenCalled();

    await userEvent.type(dialog.getByLabelText(/^password/i), "s");
    await userEvent.click(dialog.getByRole("button", { name: "Set a password" }));
    expect(setFirstPasswordAction).toHaveBeenCalledWith("elevencharss");
  });

  it("the Change password window offers Remove password only while another way in remains", async () => {
    show({ hasPassword: true, accounts: [google], offered: ["GOOGLE"], shown: ["GOOGLE"], passwordRemovable: true });
    await userEvent.click(await screen.findByRole("button", { name: "Change password" }));
    const dialog = await screen.findByRole("dialog");
    await userEvent.click(within(dialog).getByRole("button", { name: "Remove password" }));
    expect(await screen.findByText(/From now on you’ll log in with Google/)).toBeInTheDocument();
  });
});
