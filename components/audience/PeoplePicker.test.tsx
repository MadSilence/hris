import { fireEvent, render, screen } from "@testing-library/react";

import { PeoplePicker } from "./PeoplePicker";
import type { Segment } from "@/models/segment/Segment";

const resolved: Segment[] = [];
let found: { id: string; firstName: string; lastName: string; email: null }[] = [];

jest.mock("@/components/audience/hooks/useSegmentResolve", () => ({
  useSegmentResolve: (segment: Segment) => {
    resolved.push(segment);
    return { items: found, total: found.length, hasNextPage: false, isFetchingNextPage: false, fetchNextPage: jest.fn() };
  },
}));

jest.mock("@/components/auth/useAccess", () => ({
  useAccess: () => ({ access: { systemOwner: true } }),
}));

beforeAll(() => {
  Object.defineProperty(global, "ResizeObserver", {
    writable: true,
    configurable: true,
    value: class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  });
});

beforeEach(() => {
  resolved.length = 0;
  found = [];
});

const props = {
  fields: [],
  filters: [],
  onFiltersChange: jest.fn(),
  isSelected: () => false,
  onToggle: jest.fn(),
};

const lastSegment = () => resolved[resolved.length - 1];

describe("PeoplePicker", () => {
  it("searches employees only until somebody widens it", () => {
    render(<PeoplePicker {...props} />);

    // A draft is not an employee: picking from people means picking from people who work here.
    expect(lastSegment().drafts).toBe("EXCLUDE");
  });

  it("widens to people who have not arrived when it widens to people who have left", () => {
    render(<PeoplePicker {...props} includeInactive onIncludeInactiveChange={jest.fn()} />);

    // "Not an employee today" covers both the leaver and the draft.
    expect(lastSegment().drafts).toBe("INCLUDE");
    expect(lastSegment().includeInactive).toBe(true);
  });

  it("offers everyone who matches the filters only while nothing is searched: a rule cannot hold a search", () => {
    found = [{ id: "u1", firstName: "Anna", lastName: "Nowak", email: null }];
    const onMetaChange = jest.fn();
    render(<PeoplePicker {...props} onToggleAllMatching={jest.fn()} onMetaChange={onMetaChange} />);
    expect(screen.getByRole("checkbox", { name: "Select everyone who matches" })).toBeInTheDocument();
    expect(onMetaChange).toHaveBeenCalledTimes(1);

    found = [];
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Bob" } });
    expect(screen.queryByRole("checkbox", { name: "Select everyone who matches" })).not.toBeInTheDocument();
    expect(onMetaChange).toHaveBeenCalledTimes(1);
  });

  it("clearing the filters in the window waits for Apply, like every other list", () => {
    const onFiltersChange = jest.fn();
    render(<PeoplePicker {...props} filters={[{ field: "sys:office", op: "eq", value: "o1" }]} onFiltersChange={onFiltersChange} />);
    fireEvent.click(screen.getByRole("button", { name: /^Filter/ }));
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(onFiltersChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    expect(onFiltersChange).toHaveBeenCalledWith([]);
  });
});
