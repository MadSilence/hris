import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { UploadDocumentForm } from "./UploadDocumentForm";

beforeAll(() => {
  Object.defineProperty(global, "ResizeObserver", {
    writable: true,
    configurable: true,
    value: class ResizeObserver {
      observe() {
      }

      unobserve() {
      }

      disconnect() {
      }
    },
  });

  Object.defineProperty(Element.prototype, "scrollIntoView", {
    writable: true,
    configurable: true,
    value: jest.fn(),
  });
});

jest.mock("@/components/ui/SearchableSelect", () => jest.requireActual("@/test/searchableSelectMock"));

const folderSelect = () => screen.getByLabelText("Folder");
const categorySelect = () => screen.getByLabelText("Category");

const folders = [
  { id: "folder-1", name: "Contracts" },
  { id: "folder-2", name: "Payslips" },
];

const categories = [
  { id: "category-1", name: "Employment" },
];

const file = new File(["content"], "contract.pdf", { type: "application/pdf" });
const secondFile = new File(["more"], "payslip.pdf", { type: "application/pdf" });

const longFile = new File(
  ["content"],
  "573100011_840662625139539_2498625148756301642_n_extra_extra_extra.jpg",
  { type: "image/jpeg" },
);

function getUploadZone() {
  return screen.getByText(/^drop files here$/i).closest('[role="button"]')!;
}

function renderForm(props: Partial<React.ComponentProps<typeof UploadDocumentForm>> = {}) {
  return render(
    <UploadDocumentForm
      folders={folders}
      defaultFolderId="folder-1"
      onCancelAction={jest.fn()}
      onSubmitAction={jest.fn()}
      {...props}
    />,
  );
}

describe("UploadDocumentForm", () => {
  it("makes a new folder from the Folder field, named and not taken, with the upload", () => {
    const onSubmitAction = jest.fn();
    renderForm({ onSubmitAction });
    fireEvent.change(screen.getByLabelText(/^files$/i), { target: { files: [file] } });

    fireEvent.click(screen.getByRole("button", { name: "New folder…" }));
    expect(screen.getByText("New folder — it’s created with the upload.")).toBeInTheDocument();
    const name = screen.getByLabelText("Folder");
    expect(name).toHaveFocus();

    fireEvent.click(screen.getByRole("button", { name: /^upload$/i }));
    expect(screen.getByText("Name the folder")).toBeInTheDocument();

    fireEvent.change(name, { target: { value: " contracts " } });
    fireEvent.click(screen.getByRole("button", { name: /^upload$/i }));
    expect(screen.getByText("There’s already a folder called contracts")).toBeInTheDocument();
    expect(onSubmitAction).not.toHaveBeenCalled();

    fireEvent.change(name, { target: { value: "Salaries" } });
    fireEvent.click(screen.getByRole("button", { name: /^upload$/i }));
    expect(onSubmitAction.mock.calls[0][0]).toMatchObject({ newFolderName: "Salaries", folderId: undefined });
  });

  it("goes back to the existing folders from a new one", () => {
    renderForm();
    fireEvent.click(screen.getByRole("button", { name: "New folder…" }));
    fireEvent.click(screen.getByRole("button", { name: "Pick an existing one" }));
    expect(folderSelect()).toHaveValue("folder-1");
  });

  it("renders form content", () => {
    renderForm();

    expect(screen.getByLabelText(/^files$/i)).toBeInTheDocument();
    // The area itself is the button — no label above it, no button inside it.
    expect(screen.getByText(/^drop files here$/i)).toBeInTheDocument();
    expect(getUploadZone()).toHaveTextContent("or choose them · up to 20 MB each");
    expect(screen.queryByRole("button", { name: /choose files/i })).not.toBeInTheDocument();
    expect(folderSelect()).toHaveValue("folder-1");
    expect(screen.getByRole("button", { name: /^upload$/i })).toBeEnabled();
  });

  it("asks for a file under the field when Upload is pressed with none", () => {
    const onSubmitAction = jest.fn();
    renderForm({ onSubmitAction });

    expect(screen.queryByText("Please choose at least one file.")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^upload$/i }));

    expect(screen.getByText("Please choose at least one file.")).toBeInTheDocument();
    expect(onSubmitAction).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/^files$/i), { target: { files: [file] } });
    expect(screen.queryByText("Please choose at least one file.")).not.toBeInTheDocument();
  });

  it("hides the category picker when the company has none", () => {
    renderForm();

    // The folder remains; the category picker is the only conditional one.
    expect(screen.queryAllByRole("combobox")).toHaveLength(1);
  });

  it("is visible to the person by default, and the switch hides the files from them", async () => {
    const onSubmitAction = jest.fn();

    renderForm({ onSubmitAction, personFirstName: "Reza" });

    const visible = screen.getByRole("switch", { name: "Visible to Reza" });
    expect(visible).toBeChecked();
    fireEvent.change(screen.getByLabelText(/^files$/i), { target: { files: [file] } });
    fireEvent.click(screen.getByRole("button", { name: /^upload$/i }));
    await waitFor(() => expect(onSubmitAction).toHaveBeenCalledTimes(1));
    expect(onSubmitAction.mock.calls[0][0].visibility).toBe("VISIBLE_TO_EMPLOYEE");

    fireEvent.click(visible);
    fireEvent.click(screen.getByRole("button", { name: /^upload$/i }));
    await waitFor(() => expect(onSubmitAction).toHaveBeenCalledTimes(2));
    expect(onSubmitAction.mock.calls[1][0].visibility).toBe("HR_ONLY");
  });

  it("has no switch on one's own documents", () => {
    renderForm();
    expect(screen.queryByRole("switch")).not.toBeInTheDocument();
  });

  it("shows selected file after file input change", () => {
    renderForm();

    fireEvent.change(screen.getByLabelText(/^files$/i), { target: { files: [file] } });

    expect(screen.getByText("contract.pdf")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^upload$/i })).toBeEnabled();
  });

  it("queues several files and labels the submit with the count", () => {
    renderForm();

    fireEvent.change(screen.getByLabelText(/^files$/i), {
      target: { files: [file, secondFile] },
    });

    expect(screen.getByText("contract.pdf")).toBeInTheDocument();
    expect(screen.getByText("payslip.pdf")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /upload 2 files/i })).toBeEnabled();
  });

  it("does not queue the same file twice", () => {
    renderForm();

    fireEvent.change(screen.getByLabelText(/^files$/i), { target: { files: [file] } });
    fireEvent.change(screen.getByLabelText(/^files$/i), { target: { files: [file] } });

    expect(screen.getAllByText("contract.pdf")).toHaveLength(1);
  });

  it("cuts a long file name in the middle, keeping its end, and names it in full", () => {
    renderForm();

    fireEvent.change(screen.getByLabelText(/^files$/i), { target: { files: [longFile] } });

    // The cut is the stylesheet's: the head may shrink, the last characters and the extension never do.
    const fileName = screen.getByLabelText(longFile.name);
    expect(fileName).toHaveTextContent(longFile.name);
    expect(fileName.lastElementChild).toHaveTextContent(/extra\.jpg$/);
  });

  it("removes a queued file", () => {
    renderForm();

    fireEvent.change(screen.getByLabelText(/^files$/i), { target: { files: [file] } });

    fireEvent.click(screen.getByRole("button", { name: /remove contract\.pdf/i }));

    expect(screen.queryByText("contract.pdf")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^upload$/i })).toBeEnabled();
  });

  it("shows active drag state", () => {
    renderForm();

    const zone = getUploadZone();
    fireEvent.dragOver(zone);

    expect(zone).toHaveClass("bg-accent-subtle");

    fireEvent.dragLeave(zone);

    expect(zone).not.toHaveClass("bg-accent-subtle");
  });

  it("accepts files by drag and drop", () => {
    renderForm();

    fireEvent.drop(getUploadZone(), { dataTransfer: { files: [file, secondFile] } });

    expect(screen.getByText("contract.pdf")).toBeInTheDocument();
    expect(screen.getByText("payslip.pdf")).toBeInTheDocument();
  });

  it("submits the queued files and the default folder", async () => {
    const onSubmitAction = jest.fn();

    renderForm({ onSubmitAction });

    fireEvent.change(screen.getByLabelText(/^files$/i), { target: { files: [file] } });
    fireEvent.click(screen.getByRole("button", { name: /^upload$/i }));

    await waitFor(() => expect(onSubmitAction).toHaveBeenCalledTimes(1));

    expect(onSubmitAction.mock.calls[0][0]).toEqual({
      files: [file],
      folderId: "folder-1",
      categoryId: undefined,
      visibility: "VISIBLE_TO_EMPLOYEE",
    });
  });

  it("submits undefined folder for root", async () => {
    const onSubmitAction = jest.fn();

    renderForm({ onSubmitAction });

    fireEvent.change(screen.getByLabelText(/^files$/i), { target: { files: [file] } });
    fireEvent.change(folderSelect(), { target: { value: "root" } });
    fireEvent.click(screen.getByRole("button", { name: /^upload$/i }));

    await waitFor(() => expect(onSubmitAction).toHaveBeenCalledTimes(1));

    expect(onSubmitAction.mock.calls[0][0]).toEqual({
      files: [file],
      folderId: undefined,
      categoryId: undefined,
      visibility: "VISIBLE_TO_EMPLOYEE",
    });
  });

  it("submits the chosen category", async () => {
    const onSubmitAction = jest.fn();

    renderForm({ onSubmitAction, categories });

    fireEvent.change(screen.getByLabelText(/^files$/i), { target: { files: [file] } });
    fireEvent.change(categorySelect(), { target: { value: "category-1" } });
    fireEvent.click(screen.getByRole("button", { name: /^upload$/i }));

    await waitFor(() => expect(onSubmitAction).toHaveBeenCalledTimes(1));

    expect(onSubmitAction.mock.calls[0][0]).toEqual({
      files: [file],
      folderId: "folder-1",
      categoryId: "category-1",
      visibility: "VISIBLE_TO_EMPLOYEE",
    });
  });

  it("shows a validation error when submitting with nothing queued", async () => {
    renderForm();

    fireEvent.submit(screen.getByRole("button", { name: /^upload$/i }).closest("form")!);

    expect(
      await screen.findByText(/please choose at least one file/i),
    ).toBeInTheDocument();
  });

  it("calls onCancelAction", () => {
    const onCancelAction = jest.fn();

    renderForm({ onCancelAction });

    fireEvent.click(screen.getByRole("button", { name: /^cancel$/i }));

    expect(onCancelAction).toHaveBeenCalledTimes(1);
  });

  it("keeps the fields live while loading, and Cancel too", () => {
    renderForm({ isLoading: true });

    expect(screen.getByLabelText(/^files$/i)).toBeEnabled();
    expect(folderSelect()).toBeEnabled();
    expect(screen.getByRole("button", { name: /^cancel$/i })).toBeEnabled();
    expect(screen.getByRole("button", { name: /^upload$/i })).toHaveAttribute("data-loading", "true");
  });

  it("opens with the files dropped on it, and a refused file says why", () => {
    const refused = new File(["x"], "virus.exe", { type: "application/octet-stream", lastModified: 1 });
    renderForm({
      initialFiles: [file, refused],
      statuses: {
        [`${file.name}:${file.size}:${file.lastModified}`]: { state: "done" },
        [`${refused.name}:${refused.size}:${refused.lastModified}`]: { state: "failed", message: "Uploaded file type is not allowed" },
      },
    });
    expect(screen.getByText("contract.pdf")).toBeInTheDocument();
    expect(screen.getByText("Uploaded file type is not allowed")).toBeInTheDocument();
    expect(screen.getByLabelText("Uploaded")).toBeInTheDocument();
  });

  it("promises only the files that will go", () => {
    renderForm();
    const tooBig = new File(["x"], "video.pdf", { type: "application/pdf" });
    Object.defineProperty(tooBig, "size", { value: 27 * 1024 * 1024 });
    fireEvent.change(screen.getByLabelText(/^files$/i), { target: { files: [file, secondFile, tooBig] } });
    expect(screen.getByRole("button", { name: "Upload 2 files" })).toBeInTheDocument();
  });

  it("names the limit at a file that is over it, counts it, and sends the others", () => {
    const big = new File(["x"], "scan.pdf", { type: "application/pdf" });
    Object.defineProperty(big, "size", { value: 21 * 1024 * 1024 });
    const onSubmitAction = jest.fn();
    const { container } = renderForm({ initialFiles: [file, big], onSubmitAction });

    expect(screen.getByText("Over 20 MB — not added")).toBeInTheDocument();
    expect(screen.getByText("2 files")).toHaveTextContent("2 files· 1 can’t be uploaded");
    fireEvent.submit(container.querySelector("form")!);
    expect(onSubmitAction.mock.calls[0][0].files).toEqual([file]);

    fireEvent.click(screen.getByRole("button", { name: "Remove contract.pdf" }));
    fireEvent.submit(container.querySelector("form")!);
    expect(onSubmitAction).toHaveBeenCalledTimes(1);
  });
});
