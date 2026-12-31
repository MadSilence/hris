import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { DocumentCategoriesContainer } from "./DocumentCategoriesContainer";
import type { DocumentCategoryDTO } from "@/api/modules/documents/dto";

const category = (over: Partial<DocumentCategoryDTO>): DocumentCategoryDTO => ({
  id: "c1",
  name: "Certificates",
  isActive: true,
  isSystem: false,
  requiresExpiry: false,
  expiryRule: "OPTIONAL",
  remindDaysBefore: 30,
  defaultVisibility: "VISIBLE_TO_EMPLOYEE",
  ...over,
});

const usual = [
  category({}),
  category({ id: "c2", name: "Identity" }),
  category({ id: "c3", name: "Payslips", remindDaysBefore: null }),
  category({ id: "c4", name: "Retired", isActive: false }),
];

let categories = usual;
jest.mock(
  "@/components/modules/personalDocuments/hooks/useDocumentCategories",
  () => ({ useDocumentCategories: () => ({ data: categories, refetch: jest.fn(), isLoading: false }) }),
);

const mutateAsync = jest.fn(async () => ({}));
const save = jest.fn(async () => ({}));
const add = jest.fn();
const starter = (key: string, name: string) => ({ key, name, expiryRule: "NONE", remindDaysBefore: null, defaultVisibility: null });
jest.mock("@/components/modules/settings/modules/documentCategories/hooks/useDocumentCategoryMutations", () => ({
  useSaveDocumentCategory: () => ({ mutateAsync: save, isPending: false, error: null }),
  useAddDocumentCategoryStarters: () => ({ mutate: add, isPending: false }),
  useDocumentCategoryStarters: () => ({ data: [starter("contract", "Contract"), starter("id", "ID")], isLoading: false }),
  useDeleteDocumentCategory: () => ({ mutateAsync, isPending: false, error: null, reset: jest.fn() }),
}));

const get = jest.fn();
jest.mock("@/components/providers/AppDataProvider", () => ({
  useAppDataContext: () => ({ internalApiClient: { get } }),
}));

const show = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <DocumentCategoriesContainer />
    </QueryClientProvider>,
  );

beforeEach(() => {
  categories = usual;
  jest.clearAllMocks();
  get.mockReset();
});

describe("DocumentCategoriesContainer", () => {
  it("lists the categories in use with their rules, a retired one gone", () => {
    show();
    const row = screen.getByRole("button", { name: "Certificates" }).closest("[role=row]");
    expect(row).toHaveTextContent("CertificatesOptional30 days beforeVisible to the person");
    expect(screen.queryByText("Retired")).not.toBeInTheDocument();
  });

  it("finds a category by name", async () => {
    show();
    await userEvent.type(screen.getByRole("textbox", { name: "Find a category" }), "visa");
    expect(screen.getByText("Nothing called “visa”")).toBeInTheDocument();
  });

  it("keeps an optional date without a reminder", async () => {
    const user = userEvent.setup();
    show();
    await user.click(screen.getByRole("button", { name: "Add category" }));
    expect(screen.queryByRole("switch")).not.toBeInTheDocument();
    await user.type(screen.getByRole("textbox", { name: /^Name/ }), "Visa");
    await user.click(screen.getByRole("radio", { name: "Optional" }));
    expect(screen.getByRole("switch", { name: "Remind before the expiry date" })).not.toBeChecked();
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(save).toHaveBeenCalledWith(
      expect.objectContaining({ name: "Visa", expiryRule: "OPTIONAL", remindDaysBefore: 0, defaultVisibility: "" }),
    );
  });

  it("refuses a wrong number of days only while there is a date to remind of", async () => {
    const user = userEvent.setup();
    show();
    await user.click(screen.getByRole("button", { name: "Certificates" }));
    const days = screen.getByRole("textbox", { name: "Days before the expiry date" });
    await user.clear(days);
    await user.type(days, "400");
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.getByText("Enter a number from 1 to 365")).toBeInTheDocument();
    expect(save).not.toHaveBeenCalled();
    await user.click(screen.getByRole("radio", { name: "None" }));
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ id: "c1", expiryRule: "NONE", remindDaysBefore: 0 }));
  });

  it("offers the usual ones to a company with none, and counts the ticks", async () => {
    categories = [];
    const user = userEvent.setup();
    show();
    expect(screen.getByRole("button", { name: "Add all 2" })).toBeInTheDocument();
    await user.click(screen.getByRole("checkbox", { name: "Add Contract" }));
    await user.click(screen.getByRole("button", { name: "Add 1" }));
    expect(add).toHaveBeenCalledWith(["id"], expect.anything());
    await user.click(screen.getByRole("checkbox", { name: "Add ID" }));
    expect(screen.queryByRole("button", { name: /^Add( all)? \d/ })).not.toBeInTheDocument();
  });

  it("keeps a used category's documents by default, and moves them on request", async () => {
    get.mockResolvedValue({ name: "Certificates", documents: 12, trashed: 0 });
    const user = userEvent.setup();
    show();

    await user.click(screen.getByRole("button", { name: "Certificates" }));
    await user.click(screen.getByRole("button", { name: "Delete" }));

    expect(await screen.findByText("Delete Certificates?")).toBeInTheDocument();
    expect(await screen.findByText("12 documents have this category")).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Keep them as they are" })).toBeChecked();

    await user.click(screen.getByRole("radio", { name: "Move them to another category" }));
    await user.click(screen.getByRole("button", { name: "Delete and move" }));
    // No category chosen yet: the dialog says so and sends nothing.
    expect(await screen.findByText("Choose the category to move them to")).toBeInTheDocument();
    expect(mutateAsync).not.toHaveBeenCalled();

    await user.click(screen.getByRole("radio", { name: "Keep them as they are" }));
    await user.click(screen.getByRole("button", { name: "Delete category" }));
    await waitFor(() => expect(mutateAsync).toHaveBeenCalledWith({ id: "c1", strategy: "KEEP", targetCategoryId: null }));
  });

  it("asks plainly when nobody uses the category", async () => {
    get.mockResolvedValue({ name: "Payslips", documents: 0, trashed: 0 });
    const user = userEvent.setup();
    show();

    await user.click(screen.getByRole("button", { name: "Payslips" }));
    await user.click(screen.getByRole("button", { name: "Delete" }));

    expect(await screen.findByText("No documents have this category")).toBeInTheDocument();
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Delete category" })).toBeInTheDocument();
  });

  it("counts the trash too, since a move re-tags it", async () => {
    get.mockResolvedValue({ name: "Certificates", documents: 1, trashed: 1 });
    const user = userEvent.setup();
    show();

    await user.click(screen.getByRole("button", { name: "Certificates" }));
    await user.click(screen.getByRole("button", { name: "Delete" }));

    expect(await screen.findByText("1 document has this category, and 1 in the trash")).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Move them to another category" })).toBeInTheDocument();
  });

  it("offers the choice when only the trash carries the category", async () => {
    get.mockResolvedValue({ name: "Payslips", documents: 0, trashed: 2 });
    const user = userEvent.setup();
    show();

    await user.click(screen.getByRole("button", { name: "Payslips" }));
    await user.click(screen.getByRole("button", { name: "Delete" }));

    expect(await screen.findByText("2 documents in the trash have this category")).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Keep them as they are" })).toBeChecked();
  });
});
