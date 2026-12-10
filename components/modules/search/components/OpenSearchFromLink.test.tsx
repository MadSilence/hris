import { render } from "@testing-library/react";

import { OpenSearchFromLink } from "./OpenSearchFromLink";

const replace = jest.fn();
let query = "";

jest.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(query),
  useRouter: () => ({ replace }),
  usePathname: () => "/dashboard",
}));

describe("OpenSearchFromLink", () => {
  beforeEach(() => {
    replace.mockClear();
  });

  it("opens the search once and drops only its own query", () => {
    query = "search=1&tab=mine";
    const onOpen = jest.fn();
    render(<OpenSearchFromLink onOpen={onOpen} />);
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(replace).toHaveBeenCalledWith("/dashboard?tab=mine", { scroll: false });
  });

  it("does nothing without the query", () => {
    query = "tab=mine";
    const onOpen = jest.fn();
    render(<OpenSearchFromLink onOpen={onOpen} />);
    expect(onOpen).not.toHaveBeenCalled();
    expect(replace).not.toHaveBeenCalled();
  });
});
