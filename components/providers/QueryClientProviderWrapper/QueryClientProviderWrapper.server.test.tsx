/** @jest-environment node */
import { renderToString } from "react-dom/server";

describe("QueryClientProviderWrapper on the server", () => {
  it("loads and renders without a window", async () => {
    const { default: QueryClientProviderWrapper } = await import("./QueryClientProviderWrapper");
    expect(renderToString(<QueryClientProviderWrapper><p>page</p></QueryClientProviderWrapper>)).toContain("page");
  });
});
