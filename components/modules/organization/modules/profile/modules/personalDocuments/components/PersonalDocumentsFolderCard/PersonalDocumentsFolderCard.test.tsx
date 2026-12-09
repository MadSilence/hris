import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { PersonalDocumentsFolderCard } from "./PersonalDocumentsFolderCard";

const folder = { id: "f1", name: "Contracts", parentId: null, userId: "u1", createdAt: "2026-11-01T00:00:00Z", icon: "briefcase", color: "ocean" };

describe("PersonalDocumentsFolderCard", () => {
  it("shows the name and its file count, and opens on a click", () => {
    const onOpen = jest.fn();
    render(<PersonalDocumentsFolderCard folder={folder} fileCount={3} onOpen={onOpen} />);
    expect(screen.getByText("3 files")).toBeInTheDocument();
    fireEvent.click(screen.getByText("Contracts"));
    expect(onOpen).toHaveBeenCalledWith(folder);
  });

  it("takes uploaded files dragged from the list and moves them in", () => {
    const onDropDocuments = jest.fn();
    const { container } = render(<PersonalDocumentsFolderCard folder={folder} onOpen={jest.fn()} onDropDocuments={onDropDocuments} />);
    const tile = container.firstElementChild!;
    const dataTransfer = {
      types: ["application/x-noddo-documents"],
      getData: () => JSON.stringify(["d1", "d2"]),
      dropEffect: "none",
      files: [],
    };
    fireEvent.dragOver(tile, { dataTransfer });
    expect(container.querySelector("[data-slot=drop-outline]")).toBeInTheDocument();
    fireEvent.drop(tile, { dataTransfer });
    expect(onDropDocuments).toHaveBeenCalledWith(folder, ["d1", "d2"]);
    expect(container.querySelector("[data-slot=drop-outline]")).not.toBeInTheDocument();
  });

  it("offers no menu to a reader who can do nothing to it", () => {
    render(<PersonalDocumentsFolderCard folder={folder} onOpen={jest.fn()} />);
    expect(screen.queryByRole("button", { name: "Folder actions" })).not.toBeInTheDocument();
  });
});
