import { render } from "@testing-library/react";
import { NeetoCalEmbed } from "./NeetoCalEmbed";

describe("NeetoCal's inline embed", () => {
  afterEach(() => {
    delete window.neetoCal;
    document.querySelectorAll('script[src*="neetocal"]').forEach((s) => s.remove());
  });

  it("hands the embed its styles, which it reads unguarded, and the prefill token", () => {
    const embed = jest.fn();
    window.neetoCal = { embed };
    render(<NeetoCalEmbed organization="noddo-so" slug="trial-call" prefillToken="t1" label="Book a call" />);

    const options = embed.mock.calls[embed.mock.calls.length - 1][0];
    expect(options.styles).toEqual(expect.objectContaining({ height: expect.any(String) }));
    expect(options).toEqual(
      expect.objectContaining({ type: "inline", organization: "noddo-so", slug: "trial-call", queryParams: { prefill_token: "t1" } }),
    );
  });
});
