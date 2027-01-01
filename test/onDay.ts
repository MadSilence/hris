type FakeableAPI = NonNullable<Extract<Parameters<typeof jest.useFakeTimers>[0], { doNotFake?: unknown }>["doNotFake"]>[number];

/** Everything but the clock's day stays real, so timers and promises run as usual. */
const REAL: FakeableAPI[] = ["hrtime", "nextTick", "performance", "queueMicrotask", "requestAnimationFrame", "cancelAnimationFrame",
  "requestIdleCallback", "cancelIdleCallback", "setImmediate", "clearImmediate", "setInterval", "clearInterval",
  "setTimeout", "clearTimeout"];

/** Runs the file's tests on one day: dates in another year are written with the year, so "7 Dec" depends on today. */
export function onDay(day: string) {
  beforeEach(() => {
    jest.useFakeTimers({ now: new Date(`${day}T12:00:00`), doNotFake: REAL });
  });
  afterEach(() => {
    jest.useRealTimers();
  });
}
