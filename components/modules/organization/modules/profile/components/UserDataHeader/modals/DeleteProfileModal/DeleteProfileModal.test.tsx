import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { DeleteProfileModal } from "./DeleteProfileModal";

jest.mock("@/components/providers/AppDataProvider", () => ({
  useAppDataContext: () => ({ internalApiClient: { get: () => new Promise(() => {}) } }),
}));

const open = (onTerminateInstead: (() => void) | null) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <DeleteProfileModal
        isOpen
        userId="u1"
        fullName="Ada Lovelace"
        isBusy={false}
        error={null}
        onTerminateInstead={onTerminateInstead}
        onConfirm={jest.fn()}
        onClose={jest.fn()}
      />
    </QueryClientProvider>,
  );

describe("DeleteProfileModal", () => {
  it("points at End employment while it is on offer", () => {
    open(jest.fn());
    expect(screen.getByText(/end the employment instead/i)).toBeInTheDocument();
  });

  // A person whose employment has ended has no End employment to point at.
  it("does not advise ending an employment that has ended", () => {
    open(null);
    expect(screen.queryByText(/end the employment instead/i)).not.toBeInTheDocument();
    expect(screen.getByText(/cannot be undone/i)).toBeInTheDocument();
  });
});
