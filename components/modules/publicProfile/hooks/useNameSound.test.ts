import { act, renderHook } from "@testing-library/react";
import { useNameSound } from "./useNameSound";

type Sound = { src: string; currentTime: number; onended?: () => void; onpause?: () => void; play: jest.Mock; pause: jest.Mock };
const made: Sound[] = [];

beforeEach(() => {
  made.length = 0;
  jest.spyOn(window, "Audio").mockImplementation((src) => {
    const sound: Sound = { src: src ?? "", currentTime: 5, play: jest.fn().mockResolvedValue(undefined), pause: jest.fn(() => sound.onpause?.()) };
    made.push(sound);
    return sound as unknown as HTMLAudioElement;
  });
});
afterEach(() => jest.restoreAllMocks());

describe("a recorded name", () => {
  it("plays from its start, and says it plays until it ends or is stopped", () => {
    const { result } = renderHook(() => useNameSound("a.webm"));
    act(() => result.current.play());
    expect(made[0]).toMatchObject({ src: "a.webm", currentTime: 0 });
    expect(result.current.playing).toBe(true);
    act(() => made[0].onended?.());
    expect(result.current.playing).toBe(false);

    act(() => result.current.play());
    act(() => result.current.stop());
    expect(result.current.playing).toBe(false);
    expect(made).toHaveLength(1);
  });

  it("stops the old recording when another takes its place", () => {
    const { result, rerender, unmount } = renderHook(({ src }) => useNameSound(src), { initialProps: { src: "a.webm" } });
    act(() => result.current.play());
    act(() => rerender({ src: "b.webm" }));
    expect(made[0].pause).toHaveBeenCalled();
    act(() => result.current.play());
    expect(made[1].src).toBe("b.webm");
    unmount();
    expect(made[1].pause).toHaveBeenCalled();
  });
});
