import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { useActiveSectionScroll } from "./useActiveSectionScroll";

const TOPS: Record<string, number> = { first: 0, second: 500, third: 1000 };

/** The sections are known while the record still loads; the scrolling element only appears after that. */
function Record({ loading }: { loading: boolean }) {
  const [container, setContainer] = React.useState<HTMLDivElement | null>(null);
  const ids = Object.keys(TOPS);
  const { activeId, registerSection } = useActiveSectionScroll({ container, sectionIds: ids });
  if (loading) return null;
  return (
    <>
      <div ref={setContainer} data-test="scroll">
        {ids.map((id) => (
          <section
            key={id}
            ref={(el) => {
              if (el) Object.defineProperty(el, "offsetTop", { value: TOPS[id], configurable: true });
              registerSection(id, el);
            }}
          />
        ))}
      </div>
      <output>{activeId}</output>
    </>
  );
}

it("follows the scroll of a container that mounted after the sections were known", () => {
  jest.spyOn(window, "requestAnimationFrame").mockImplementation((run) => {
    run(0);
    return 1;
  });
  const { rerender } = render(<Record loading />);
  rerender(<Record loading={false} />);
  const scroll = screen.getByTestId("scroll");
  Object.defineProperty(scroll, "scrollHeight", { value: 5000 });
  Object.defineProperty(scroll, "clientHeight", { value: 400 });

  act(() => {
    scroll.scrollTop = 600;
    fireEvent.scroll(scroll);
  });

  expect(screen.getByRole("status")).toHaveTextContent("second");
});
