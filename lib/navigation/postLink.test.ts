import { isPostHref, navigationOptions, postHref } from "./postLink";

describe("postLink", () => {
  it("names one post's address", () => {
    expect(postHref("n1")).toBe("/hub/news/n1");
  });

  it("tells a post from the News list and from other pages", () => {
    expect(isPostHref("/hub/news/n1")).toBe(true);
    expect(isPostHref("/hub/news/n1?x=1")).toBe(true);
    expect(isPostHref("/hub/news")).toBe(false);
    expect(isPostHref("/hub/handbook/n1")).toBe(false);
  });

  it("keeps the page under a post still, and lets any other page scroll", () => {
    expect(navigationOptions("/hub/news/n1")).toEqual({ scroll: false });
    expect(navigationOptions("/inbox")).toBeUndefined();
  });
});
