/**
 * @jest-environment jsdom
 */
type Trail = typeof import("./backTrail");

/** A fresh module per test: the trail keeps the current screen in module state. */
const load = (): Trail => {
  let mod: Trail | undefined;
  jest.isolateModules(() => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- a fresh module per test, only here
    mod = require("./backTrail") as Trail;
  });
  return mod as Trail;
};

const leaveScreen = (trail: Trail, title: string, to: string) => {
  document.body.innerHTML = `<main><h1>${title}</h1></main>`;
  trail.noteLeaving();
  return trail.recordNavigation(to);
};

beforeEach(() => {
  window.sessionStorage.clear();
  document.body.innerHTML = "";
});

describe("backTrail", () => {
  it("puts the screen being left on the trail and takes it off on the way back", () => {
    const trail = load();
    trail.recordNavigation("/hub");
    leaveScreen(trail, "Company hub", "/hub/manage");
    expect(trail.previousScreen()).toMatchObject({ url: "/hub", label: "Company hub" });

    trail.recordNavigation("/hub");
    expect(trail.previousScreen()).toBeNull();
  });

  it("does not count a change of the query as a new screen", () => {
    const trail = load();
    trail.recordNavigation("/tasks");
    leaveScreen(trail, "Tasks", "/tasks?view=ALL");
    expect(trail.previousScreen()).toBeNull();
  });

  // Walk 2026-11-30: a post opened over News and closed again left the post's own address on the trail, so the News
  // page's back link read "News" and reopened the post.
  it("does not move when a news post opens over a screen and closes again", () => {
    const trail = load();
    trail.recordNavigation("/hub/news");
    leaveScreen(trail, "News", "/hub/news/p1");
    leaveScreen(trail, "News", "/hub/news");
    expect(trail.previousScreen()).toBeNull();
  });

  it("does not move when a post opened directly is closed onto News", () => {
    const trail = load();
    trail.recordNavigation("/hub/news/p1");
    leaveScreen(trail, "News", "/hub/news");
    expect(trail.previousScreen()).toBeNull();
  });

  it("keeps the screen under a post when the post leads elsewhere", () => {
    const trail = load();
    trail.recordNavigation("/dashboard");
    leaveScreen(trail, "Home", "/hub/news/p1");
    leaveScreen(trail, "Home", "/organization/people/u1");
    expect(trail.previousScreen()).toMatchObject({ url: "/hub/news/p1" });
  });
});
