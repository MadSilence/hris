import { act, fireEvent, render, screen } from "@testing-library/react";
import type { Task } from "@/models/lifecycle";
import { partialMock } from "@/test/types";
import { RequestBoxes } from "./RequestBox";

const mockUpload = jest.fn();
jest.mock("../actions", () => ({ uploadForRequestAction: (form: FormData) => mockUpload(form) }));
jest.mock("@/components/modules/organization/modules/profile/modules/personalDocuments/hooks/useDocumentCategories", () => ({
  useDocumentCategories: () => ({ data: [{ id: "passports", name: "Passports", requiresExpiry: true }] }),
}));
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn() }));

const task = partialMock<Task>({ id: "t", title: "Passport", kind: "DOCUMENT", status: "OPEN", processId: null, subject: { id: "me", name: "Aino" }, assignee: { id: "me", name: "Aino" } });

const pick = (size: number) => {
  const file = new File(["x"], "scan.pdf", { type: "application/pdf" });
  Object.defineProperty(file, "size", { value: size });
  fireEvent.change(document.querySelector("input[type=file]")!, { target: { files: [file] } });
};
const send = () => act(async () => {
  fireEvent.submit(document.querySelector("form")!);
});

beforeEach(() => mockUpload.mockReset());

const open = (asked = task) => render(<RequestBoxes tasks={[asked]} openTaskId="t" onUploadedAction={jest.fn()} />);

it("says a file is over the limit when it is added, and does not send it", async () => {
  open();
  expect(screen.getByText(/up to 20 MB each/)).toBeInTheDocument();
  pick(21 * 1024 * 1024);
  expect(screen.getByText("Over 20 MB — not added")).toBeInTheDocument();
  await send();
  expect(mockUpload).not.toHaveBeenCalled();
});

it("survives a call the server cut off: the window stays, says so and can be sent again", async () => {
  open();
  pick(1024);
  mockUpload.mockRejectedValueOnce(new Error("Minified React error 441"));
  await send();
  expect(screen.getByRole("alert")).not.toHaveTextContent("Minified");
  expect(screen.getByText("scan.pdf", { exact: false })).toBeInTheDocument();

  mockUpload.mockResolvedValueOnce({ status: "SUCCESS" });
  await send();
  expect(mockUpload).toHaveBeenCalledTimes(2);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

it("asks for the date when the category needs one, before anything is sent", async () => {
  open({ ...task, category: { id: "passports", name: "Passports" } });
  expect(screen.queryByText(/optional/i)).not.toBeInTheDocument();
  pick(1024);
  await send();
  expect(screen.getByText("Your company asks for an expiry date on passports.")).toBeInTheDocument();
  expect(mockUpload).not.toHaveBeenCalled();
});
