import { act, fireEvent, render, screen } from "@testing-library/react";
import { useActiveSectionScroll } from "./useActiveSectionScroll";

const TOPS: Record<string, number> = { first: 0, second: 500, third: 1000 };
const HEIGHT = 400;

/** Places a section as if laid out at `top` in a page scrolled by `scrolled()`. */
function place(el: HTMLElement, top: number, scrolled: () => number) {
  el.getBoundingClientRect = () => {
    const y = top - scrolled();
    return { top: y, bottom: y + 450, left: 0, right: 0, width: 0, height: 450, x: 0, y, toJSON: () => ({}) };
  };
}

/** The sections are known while the record still loads; they mount, inside the page, only after that. */
function Record({ loading, scrolled, pick }: { loading: boolean; scrolled: () => number; pick?: string }) {
  const ids = Object.keys(TOPS);
  const { activeId, registerSection, scrollToId } = useActiveSectionScroll({ sectionIds: ids, offsetTop: 32 });
  if (loading) return null;
  return (
    <>
      {ids.map((id) => (
        <section
          key={id}
          ref={(el) => {
            if (el) place(el, TOPS[id], scrolled);
            registerSection(id, el);
          }}
        />
      ))}
      {pick && <button type="button" onClick={() => scrollToId(pick)}>pick</button>}
      <output>{activeId}</output>
    </>
  );
}

beforeEach(() => {
  jest.spyOn(window, "requestAnimationFrame").mockImplementation((run) => {
    run(0);
    return 1;
  });
});

afterEach(() => jest.restoreAllMocks());

/** The app shell's scrolling area, as the page's scroller. */
function renderInScroller(pick?: string) {
  const scroller = document.createElement("div");
  scroller.style.overflowY = "auto";
  document.body.appendChild(scroller);
  Object.defineProperty(scroller, "scrollHeight", { value: 5000 });
  Object.defineProperty(scroller, "clientHeight", { value: HEIGHT });
  scroller.getBoundingClientRect = () => ({ top: 0, bottom: HEIGHT, left: 0, right: 0, width: 0, height: HEIGHT, x: 0, y: 0, toJSON: () => ({}) });
  scroller.scrollTo = jest.fn() as unknown as typeof scroller.scrollTo;
  const scrolled = () => scroller.scrollTop;
  const view = render(<Record loading scrolled={scrolled} pick={pick} />, { container: scroller });
  view.rerender(<Record loading={false} scrolled={scrolled} pick={pick} />);
  return scroller;
}

it("follows the page's scroller, found from sections that mounted after their ids were known", () => {
  const scroller = renderInScroller();

  act(() => {
    scroller.scrollTop = 600;
    fireEvent.scroll(scroller);
  });

  expect(screen.getByRole("status")).toHaveTextContent("second");
});

it("lights the last section at the bottom of the page", () => {
  const scroller = renderInScroller();

  act(() => {
    scroller.scrollTop = 5000 - HEIGHT;
    fireEvent.scroll(scroller);
  });

  expect(screen.getByRole("status")).toHaveTextContent("third");
});

it("scrolls the page to a picked section, below the page's top margin", () => {
  const scroller = renderInScroller("third");
  act(() => {
    scroller.scrollTop = 100;
  });

  fireEvent.click(screen.getByRole("button", { name: "pick" }));

  expect(scroller.scrollTo).toHaveBeenCalledWith({ top: 1000 - 32, behavior: "smooth" });
  expect(screen.getByRole("status")).toHaveTextContent("third");
});

it("follows the window when nothing around the sections scrolls", () => {
  Object.defineProperty(document.documentElement, "scrollHeight", { value: 5000, configurable: true });
  const scrolled = () => window.scrollY;
  const view = render(<Record loading scrolled={scrolled} />);
  view.rerender(<Record loading={false} scrolled={scrolled} />);

  act(() => {
    window.scrollY = 1100;
    fireEvent.scroll(window);
  });

  expect(screen.getByRole("status")).toHaveTextContent("third");
});
