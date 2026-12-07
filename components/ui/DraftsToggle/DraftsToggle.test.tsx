import { render, screen } from "@testing-library/react";

import { DraftsToggle } from "./DraftsToggle";

describe("DraftsToggle", () => {
  it("is absent when there is nothing to show", () => {
    const { container } = render(<DraftsToggle count={0} showingDrafts={false} onChange={jest.fn()} />);

    // A control that can only open an empty list is not drawn at all.
    expect(container).toBeEmptyDOMElement();
  });

  it("names the number so the reader knows what they are opening", () => {
    render(<DraftsToggle count={3} showingDrafts={false} onChange={jest.fn()} />);

    expect(screen.getByRole("button", { name: "Drafts 3" })).toBeInTheDocument();
  });

  it("leaves the drafts view when the last draft goes", () => {
    const onChange = jest.fn();
    render(<DraftsToggle count={0} showingDrafts onChange={onChange} />);

    // Inviting the last draft while the segment is open must not leave an empty list with no way back.
    expect(onChange).toHaveBeenCalledWith(false);
  });
});
