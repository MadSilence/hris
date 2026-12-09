import { renderHook } from "@testing-library/react";
import type { TaskPersonFacet } from "@/models/lifecycle";
import { useKeepPicked } from "./useKeepPicked";

const person = (id: string, name: string, count: number): TaskPersonFacet => ({
  id,
  name,
  firstName: name.split(" ")[0],
  avatarUrl: null,
  count,
});

const lena = person("lena", "Lena Brandt", 1);
const marc = person("marc", "Marc Weber", 3);

describe("useKeepPicked", () => {
  // Regression: the picked assignee's last task done took them out of the list and the pill lost its name.
  it("keeps the picked person, with 0, after the board stops listing them", () => {
    const { result, rerender } = renderHook(({ people, value }) => useKeepPicked(people, value), {
      initialProps: { people: [lena, marc], value: "lena" as string | null },
    });
    expect(result.current).toEqual([lena, marc]);

    rerender({ people: [marc], value: "lena" });
    expect(result.current).toEqual([marc, { ...lena, count: 0 }]);
  });

  it("forgets them once the filter is cleared", () => {
    const { result, rerender } = renderHook(({ people, value }) => useKeepPicked(people, value), {
      initialProps: { people: [lena, marc], value: "lena" as string | null },
    });
    rerender({ people: [marc], value: null });
    rerender({ people: [marc], value: "lena" });
    expect(result.current).toEqual([marc]);
  });
});
