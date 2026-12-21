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

/** jsdom has no navigation timing: give the document the load type a browser would report. */
const loadedBy = (type: string) => {
  Object.defineProperty(performance, "getEntriesByType", {
    configurable: true,
    value: (kind: string) => (kind === "navigation" ? [{ type }] : []),
  });
};

afterEach(() => {
  Reflect.deleteProperty(performance, "getEntriesByType");
});

describe("backTrail", () => {
  // An address typed into a tab that had been on Manage hub gave a settings page the back link "Manage hub".
  it("forgets an earlier visit's trail when the tab is loaded at a new address", () => {
    window.sessionStorage.setItem("hris_back_trail", JSON.stringify([{ url: "/hub/manage", label: "Manage hub", scroll: 0 }]));
    loadedBy("navigate");
    const trail = load();
    trail.recordNavigation("/settings/automation/integrations");
    expect(trail.previousScreen()).toBeNull();
  });

  it("keeps the trail through a reload", () => {
    window.sessionStorage.setItem("hris_back_trail", JSON.stringify([{ url: "/hub/manage", label: "Manage hub", scroll: 0 }]));
    loadedBy("reload");
    const trail = load();
    trail.recordNavigation("/hub/manage/pages");
    expect(trail.previousScreen()).toMatchObject({ url: "/hub/manage" });
  });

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

  it("keeps naming the screen before Manage hub while its tabs change", () => {
    const trail = load();
    trail.recordNavigation("/hub");
    leaveScreen(trail, "Company hub", "/hub/manage");
    leaveScreen(trail, "Manage hub", "/hub/manage/posts");
    leaveScreen(trail, "Manage hub", "/hub/manage/settings");
    expect(trail.previousScreen()).toMatchObject({ url: "/hub", label: "Company hub" });

    leaveScreen(trail, "Manage hub", "/hub/manage/pages/p1/edit");
    expect(trail.previousScreen()).toMatchObject({ url: "/hub/manage/settings", label: "Manage hub" });
  });

  // A post opened over News and closed again must not leave its address on the trail.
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

  // Attendance scrolls its table in a frame of its own while `main` stays at 0.
  it("records and restores the scroll of a list that scrolls inside the page", () => {
    const sized = (el: HTMLElement, scrollHeight: number, clientHeight: number) => {
      Object.defineProperty(el, "scrollHeight", { configurable: true, value: scrollHeight });
      Object.defineProperty(el, "clientHeight", { configurable: true, value: clientHeight });
    };
    const drawAttendance = () => {
      document.body.innerHTML = `<main style="overflow-y:auto"><h1>Attendance</h1><div id="list" style="overflow-y:auto"></div></main>`;
      const main = document.querySelector("main") as HTMLElement;
      const list = document.getElementById("list") as HTMLElement;
      sized(main, 800, 800);
      sized(list, 4000, 700);
      return list;
    };

    const trail = load();
    trail.recordNavigation("/attendance");
    drawAttendance().scrollTop = 600;
    trail.noteLeaving();
    trail.recordNavigation("/organization/people/u1");
    expect(trail.previousScreen()).toMatchObject({ url: "/attendance", scroll: 600 });

    const { restoreScroll } = trail.recordNavigation("/attendance");
    const list = drawAttendance();
    expect(trail.restorePageScroll(restoreScroll ?? 0)).toBe(true);
    expect(list.scrollTop).toBe(600);
  });

  it("says it has not got there while the list is still too short to scroll that far", () => {
    const trail = load();
    document.body.innerHTML = `<main style="overflow-y:auto"><div id="list" style="overflow-y:auto"></div></main>`;
    const list = document.getElementById("list") as HTMLElement;
    Object.defineProperty(list, "scrollHeight", { configurable: true, value: 1000 });
    Object.defineProperty(list, "clientHeight", { configurable: true, value: 700 });
    // A browser clamps scrollTop to what the content allows; jsdom does not, so clamp it as the browser would.
    let top = 0;
    Object.defineProperty(list, "scrollTop", {
      configurable: true,
      get: () => top,
      set: (v: number) => {
        top = Math.min(v, 300);
      },
    });
    expect(trail.restorePageScroll(600)).toBe(false);
    expect(list.scrollTop).toBe(300);
  });

  it("keeps the screen under a post when the post leads elsewhere", () => {
    const trail = load();
    trail.recordNavigation("/dashboard");
    leaveScreen(trail, "Home", "/hub/news/p1");
    leaveScreen(trail, "Home", "/organization/people/u1");
    expect(trail.previousScreen()).toMatchObject({ url: "/hub/news/p1" });
  });

  it("treats a profile's tabs as one screen, and another person's profile as a new one", () => {
    const ada = "/organization/people/11111111-1111-4111-8111-111111111111";
    const bob = "/organization/people/22222222-2222-4222-8222-222222222222";
    const trail = load();
    trail.recordNavigation("/organization/people");
    leaveScreen(trail, "People", ada);
    leaveScreen(trail, "Ada Lovelace", `${ada}/time-off`);
    expect(trail.previousScreen()).toMatchObject({ url: "/organization/people" });
    leaveScreen(trail, "Ada Lovelace", `${bob}/attendance`);
    expect(trail.previousScreen()).toMatchObject({ url: `${ada}/time-off`, label: "Ada Lovelace" });
    expect(trail.profileOf(`${bob}/attendance?x=1`)).toBe(bob.split("/").at(-1));
  });
});
