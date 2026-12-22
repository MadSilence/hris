import { fireEvent, render, screen, within } from "@testing-library/react";
import type { FormSummary } from "@/models/forms";
import { partialMock } from "@/test/types";
import { FormsPageContainer } from "./FormsPageContainer";

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
  usePathname: () => "/forms",
  useSearchParams: () => new URLSearchParams(),
}));
jest.mock("@/components/auth/useAccess", () => ({ useCanAccess: () => true }));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({ useCurrentUser: () => ({ userId: "u1" }) }));
jest.mock("../actions", () => ({}));
jest.mock("../send", () => ({ SendFormDialog: () => null }));
const mockForm = partialMock<FormSummary>({ id: "f1", name: "Welcome", category: null, archivedAt: null });
jest.mock("../hooks", () => ({
  useForms: () => ({ data: [mockForm], isLoading: false, error: null }),
  useArchivedForms: () => ({ data: [], isLoading: false, error: null }),
  useInvalidateForms: () => jest.fn(),
}));
jest.mock("./FormCard", () => ({
  FormCard: (props: { onArchive: () => void; onDelete: () => void }) => (
    <>
      <button type="button" onClick={props.onArchive}>card archive</button>
      <button type="button" onClick={props.onDelete}>card delete</button>
    </>
  ),
}));
jest.mock("@/components/modules/archive/useArchiveImpact", () => ({
  useArchiveImpact: () => ({ data: { automations: ["Ask on day thirty"], planned: [] }, isLoading: false, isError: false }),
}));

it.each(["archive", "delete"])("names the flows that %s of a form pauses", (action) => {
  render(<FormsPageContainer />);
  fireEvent.click(screen.getByRole("button", { name: `card ${action}` }));

  expect(within(screen.getByRole("alertdialog")).getByText(/Ask on day thirty/)).toBeInTheDocument();
});
