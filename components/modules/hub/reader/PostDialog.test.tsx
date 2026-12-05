import { act, fireEvent, render, screen } from "@testing-library/react";
import { ApiError, ForbiddenError } from "@/components/clients/exceptions";
import type { Post } from "@/models/hub";
import { PostDialog, PostDialogRoute } from "./PostDialog";

type PostQuery = { data?: Post; isLoading: boolean; isError: boolean; error: unknown; refetch: jest.Mock };

let query: PostQuery;
const back = jest.fn();
const replace = jest.fn();
let pathname = "/hub/news/p1";

jest.mock("next/navigation", () => ({
  usePathname: () => pathname,
  useRouter: () => ({ back, replace, push: jest.fn() }),
}));
jest.mock("@/components/modules/hub/hooks", () => ({
  useHubPost: () => query,
  useInvalidateHub: () => jest.fn(),
  unwrapHub: (result: unknown) => result,
}));
jest.mock("@/components/modules/hub/actions", () => ({ saveHubItemAction: jest.fn(), unsaveHubItemAction: jest.fn() }));

const body = (text: string) => JSON.stringify({ type: "doc", content: text ? [{ type: "paragraph", content: [{ type: "text", text }] }] : [] });

const post = (over: Partial<Post> = {}): Post => ({
  id: "p1",
  title: "Summer party",
  body: body("Food, music and the whole team on the terrace."),
  coverFileId: null,
  author: { id: "u1", name: "Petr Kastahlod", jobTitle: "Product engineer", avatarUrl: null },
  publishedAt: "2026-11-29T09:00:00Z",
  audienceLabel: "EVERYONE",
  pinned: false,
  saved: false,
  ...over,
});

const loaded = (p: Post): PostQuery => ({ data: p, isLoading: false, isError: false, error: null, refetch: jest.fn() });

beforeEach(() => {
  pathname = "/hub/news/p1";
  back.mockReset();
  replace.mockReset();
});

describe("PostDialog", () => {
  it("shows the post: the title as the dialog's name, Save, the author row and the text (N1, N2)", () => {
    query = loaded(post());
    render(<PostDialog id="p1" onClose={jest.fn()} />);
    expect(screen.getByRole("dialog", { name: "Summer party" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "Summer party" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
    expect(screen.getByText("Petr Kastahlod")).toBeInTheDocument();
    expect(screen.getByText("Product engineer")).toBeInTheDocument();
    expect(screen.getByText("Food, music and the whole team on the terrace.")).toBeInTheDocument();
  });

  it("draws the cover when the post has one, and no text block for a title-only post (N1, N6)", () => {
    query = loaded(post({ coverFileId: "f1", body: body("") }));
    render(<PostDialog id="p1" onClose={jest.fn()} />);
    expect(screen.getByRole("img", { name: "Photo from the post" })).toBeInTheDocument();
    expect(screen.queryByText("Food, music and the whole team on the terrace.")).not.toBeInTheDocument();
  });

  it("marks a saved post as saved (N1b)", () => {
    query = loaded(post({ saved: true }));
    render(<PostDialog id="p1" onClose={jest.fn()} />);
    expect(screen.getByRole("button", { name: "Saved" })).toHaveAttribute("aria-pressed", "true");
  });

  it("closes with ×", () => {
    query = loaded(post());
    const onClose = jest.fn();
    render(<PostDialog id="p1" onClose={onClose} />);
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalled();
  });

  it("shows nothing, then the ring, while loading — and × at once (N4)", () => {
    jest.useFakeTimers();
    query = { isLoading: true, isError: false, error: null, refetch: jest.fn() };
    render(<PostDialog id="p1" onClose={jest.fn()} />);
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    act(() => {
      jest.advanceTimersByTime(400);
    });
    expect(document.querySelector("[aria-busy='true']")).not.toBeNull();
    jest.useRealTimers();
  });

  it("says the post could not load, with Try again and no code (N5)", () => {
    const refetch = jest.fn();
    query = { isLoading: false, isError: true, error: new ApiError("walk", { status: 500, code: "E00500" }), refetch };
    render(<PostDialog id="p1" onClose={jest.fn()} />);
    expect(screen.getByText("We couldn’t load this post")).toBeInTheDocument();
    expect(screen.getByText("Nothing is lost. Try again in a moment.")).toBeInTheDocument();
    expect(screen.queryByText("E00500")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(refetch).toHaveBeenCalled();
  });

  it("shows the private page, never the post, outside the audience — Go back closes", () => {
    const onClose = jest.fn();
    query = { isLoading: false, isError: true, error: new ForbiddenError("no", { status: 403, code: "HB00020" }), refetch: jest.fn() };
    render(<PostDialog id="p1" onClose={onClose} />);
    expect(screen.getByText("This page is private")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Go to home" })).toHaveAttribute("href", "/dashboard");
    fireEvent.click(screen.getByRole("button", { name: "Go back" }));
    expect(onClose).toHaveBeenCalled();
  });
});

describe("PostDialogRoute", () => {
  it("over the page one was on, closing goes back", () => {
    query = loaded(post());
    render(<PostDialogRoute id="p1" over="page" />);
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(back).toHaveBeenCalled();
    expect(replace).not.toHaveBeenCalled();
  });

  it("opened directly, it lies over the News list and closing leaves it there", () => {
    query = loaded(post());
    render(<PostDialogRoute id="p1" over="news" />);
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(replace).toHaveBeenCalledWith("/hub/news", { scroll: false });
  });

  it("draws nothing once the address has moved on to another page", () => {
    query = loaded(post());
    pathname = "/hub/handbook/x";
    render(<PostDialogRoute id="p1" over="page" />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

// C1: the route structure the dialog depends on. A move inside the app is caught by the `@modal` slot of the app's
// layout; a direct load is the post's own page, which draws the News list under the dialog.
describe("the post's routes", () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- read once, only here
  const fs = require("fs") as typeof import("fs");
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- read once, only here
  const path = require("path") as typeof import("path");
  const app = path.resolve(__dirname, "../../../../app/(app)");
  const read = (file: string) => fs.readFileSync(path.join(app, file), "utf8");

  it("catches /hub/news/{id} in the @modal slot, over the page one was on", () => {
    expect(read("@modal/(...)hub/news/[id]/page.tsx")).toContain('over="page"');
    expect(read("@modal/default.tsx")).toContain("return null");
    expect(read("layout.tsx")).toMatch(/\{modal\}/);
  });

  // Walk 2026-11-30: with `(.)` and no slot page under the other sections, a post opened from `/tasks` or Home crashed
  // the router ("initialTree is not iterable"); it worked only from `/hub`. Since HARDENING_PLAN 3.5 every section has
  // its own empty slot page, not one root catch-all (which took `/login` with it) — `test/strictRouteMatching.test.ts`
  // checks every address; these are the two the walk met.
  it("catches from the app's root and matches every other address with an empty slot", () => {
    expect(fs.existsSync(path.join(app, "@modal/(.)hub"))).toBe(false);
    expect(fs.existsSync(path.join(app, "@modal/[...catchAll]"))).toBe(false);
    expect(read("@modal/EmptySlot.tsx")).toContain("return null");
    expect(read("@modal/tasks/page.tsx")).toContain("EmptySlot");
    expect(read("@modal/dashboard/page.tsx")).toContain("EmptySlot");
    expect(read("@modal/hub/[...rest]/page.tsx")).toContain("EmptySlot");
  });

  it("draws a direct load over the News list", () => {
    const page = read("hub/news/[id]/page.tsx");
    expect(page).toContain("<NewsContainer />");
    expect(page).toContain('over="news"');
  });
});
