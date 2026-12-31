import { fireEvent, render, screen } from "@testing-library/react";
import { PickDocumentDialog } from "./PickDocumentDialog";
import type { SectionDocumentRow } from "@/api/modules/signing/dto";
import { partialMock } from "@/test/types";

const row = partialMock<SectionDocumentRow>({
  personName: "Kevin Pinas",
  mayAsk: true,
  outForSignature: false,
  document: partialMock<SectionDocumentRow["document"]>({
    id: "d1",
    name: "walk-contract.pdf",
    mimeType: "application/pdf",
    categoryName: "Contract",
    signedAt: null,
  }),
});

const named = (name: string, over: Partial<SectionDocumentRow>) =>
  partialMock<SectionDocumentRow>({ ...row, ...over, document: { ...row.document, id: name, name } });
let mockRows = [
  row,
  named("already-out.pdf", { outForSignature: true }),
  named("not-mine-to-send.pdf", { mayAsk: false }),
];

const NONE = "No PDFs to send.";
let mockMore = false;
jest.mock("../hooks/useDocumentsSection", () => ({
  useSectionDocuments: () => ({
    isLoading: false,
    isError: false,
    data: { pages: [{ rows: mockRows }] },
    hasNextPage: mockMore,
  }),
}));

describe("PickDocumentDialog", () => {
  it("offers only the files the reader may send now", () => {
    render(<PickDocumentDialog onCloseAction={jest.fn()} onNextAction={jest.fn()} />);
    expect(screen.getAllByRole("radio")).toHaveLength(1);
    expect(screen.getByRole("radio", { name: /walk-contract\.pdf/ })).toBeInTheDocument();
  });

  it("draws a row's box without a button inside the row's button, so the markup is valid", () => {
    render(<PickDocumentDialog onCloseAction={jest.fn()} onNextAction={jest.fn()} />);
    const option = screen.getByRole("radio", { name: /walk-contract\.pdf/ });
    expect(option.querySelector("button")).toBeNull();

    fireEvent.click(option);
    expect(option).toHaveAttribute("aria-checked", "true");
    expect(option.querySelector("[data-state=checked]")).not.toBeNull();
  });
});

it("does not say there is nothing while there is more to load", () => {
  mockRows = [];
  mockMore = true;
  const { rerender } = render(<PickDocumentDialog onCloseAction={jest.fn()} onNextAction={jest.fn()} />);
  expect(screen.getByRole("button", { name: "Load more" })).toBeInTheDocument();
  expect(screen.queryByText(NONE)).not.toBeInTheDocument();
  mockMore = false;
  rerender(<PickDocumentDialog onCloseAction={jest.fn()} onNextAction={jest.fn()} />);
  expect(screen.getByText(NONE)).toBeInTheDocument();
});
