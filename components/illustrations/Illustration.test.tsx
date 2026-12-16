import { render } from "@testing-library/react";

import { Illustration } from "./Illustration";

describe("Illustration", () => {
  it("gives each copy of a clipped scene its own clip path", () => {
    const { container } = render(
      <>
        <Illustration scene="celebrations" />
        <Illustration scene="celebrations" />
      </>,
    );

    const ids = [...container.querySelectorAll("clipPath")].map((clip) => clip.id);
    expect(ids).toHaveLength(2);
    expect(new Set(ids).size).toBe(2);
    container.querySelectorAll("svg").forEach((svg, i) => {
      expect(svg.querySelector("[clip-path]")?.getAttribute("clip-path")).toBe(`url(#${ids[i]})`);
    });
    expect(container.querySelector('[data-role="ring"]')).toHaveAttribute("stroke", "currentColor");
  });
});
