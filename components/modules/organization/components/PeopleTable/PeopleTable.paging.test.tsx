import { render } from "@testing-library/react";

import type { UsersSearchItemDTO } from "@/models/user/fields";
import { partialMock } from "@/test/types";
import PeopleTable from "./PeopleTable";

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));

class FakeObserver {
  constructor(private readonly report: (entries: { isIntersecting: boolean }[]) => void) {}
  observe() {
    this.report([{ isIntersecting: true }]);
  }
  unobserve() {}
  disconnect() {}
}

describe("PeopleTable — the next page", () => {
  const real = window.IntersectionObserver;
  beforeEach(() => {
    window.IntersectionObserver = FakeObserver as unknown as typeof IntersectionObserver;
  });
  afterEach(() => {
    window.IntersectionObserver = real;
  });

  it("is asked for when the people arrived while the table still showed its skeleton", () => {
    const onLoadMore = jest.fn();
    const data = [partialMock<UsersSearchItemDTO>({ id: "p1", firstName: "Ada", lastName: "Byron" })];
    const columns = [{ id: "sys:first_name", label: "Name", checked: true }];
    const table = (isLoading: boolean) => (
      <PeopleTable data={data} hasMore isLoading={isLoading} onLoadMore={onLoadMore} visibleColumns={columns} fieldsMeta={[]} />
    );

    const { rerender } = render(table(true));
    expect(onLoadMore).not.toHaveBeenCalled();
    rerender(table(false));

    expect(onLoadMore).toHaveBeenCalled();
  });
});
