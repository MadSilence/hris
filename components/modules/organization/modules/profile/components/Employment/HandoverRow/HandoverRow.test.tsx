import { act, fireEvent, render, screen } from "@testing-library/react";
import type { UserRefDTO } from "@/models/segment/Segment";
import { HandoverRow } from "./HandoverRow";
import type { HandoverChoice } from "./handover";

const everyone = [
  { id: "m", firstName: "Maya", lastName: "Stone", email: "maya@x.io" },
  { id: "a", firstName: "Ada", lastName: "Lovelace", email: "ada@x.io" },
  { id: "g", firstName: "Grace", lastName: "Hopper", email: "grace@x.io" },
] as UserRefDTO[];

jest.mock("@/components/audience/hooks/useSegmentResolve", () => ({
  useSegmentResolve: (_segment: unknown, enabled: boolean, q: string) => ({
    items: enabled ? everyone.filter((u) => `${u.firstName} ${u.lastName}`.toLowerCase().includes(q.toLowerCase())) : [],
    isLoading: false,
  }),
}));

beforeAll(() => {
  global.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} } as unknown as typeof ResizeObserver;
});
beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

const show = (choice: HandoverChoice, onChange = jest.fn()) => {
  render(
    <HandoverRow title="Open tasks" count="3 tasks" choice={choice} onChange={onChange}
      manager={{ id: "m", name: "Maya Stone" }} leaverName="Tom" />,
  );
  return onChange;
};
const field = () => screen.getByRole("combobox", { name: "Open tasks" });

describe("HandoverRow", () => {
  it("opens with the manager first and Keep last, and hands the work to the person picked", () => {
    const onChange = show({ kind: "manager" });
    expect(field()).toHaveValue("Maya Stone · line manager");
    fireEvent.focus(field());
    const options = screen.getAllByRole("option");
    expect(options).toHaveLength(4);
    expect(options[0]).toHaveTextContent("Maya Stone");
    expect(options[3]).toHaveTextContent("Keep with Tom");

    fireEvent.click(options[2]);
    expect(onChange).toHaveBeenCalledWith({ kind: "person", person: expect.objectContaining({ id: "g" }) });
  });

  it("searches on the server and finds the manager by name too", () => {
    show({ kind: "keep" });
    expect(field()).toHaveValue("Keep with Tom");
    fireEvent.change(field(), { target: { value: "maya" } });
    act(() => {
      jest.advanceTimersByTime(300);
    });
    expect(screen.getAllByRole("option").map((o) => o.getAttribute("id")?.split("-").pop())).toEqual(["__manager", "__keep"]);
  });

  it("shows a picked person who is not in the list", () => {
    show({ kind: "person", person: { id: "z", firstName: "Zoe", lastName: "Quinn" } });
    expect(field()).toHaveValue("Zoe Quinn");
  });
});
