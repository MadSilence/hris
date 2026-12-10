import { fittedTrack, fitWidths, type ColumnFit } from "./fittedColumns";

const NAME: ColumnFit = { cap: 320, least: 196, guess: 260 };
const DATE: ColumnFit = { cap: 140, least: 100, guess: 110 };

describe("fitted columns", () => {
  it("makes a grid track that grows by its content width, capped", () => {
    expect(fittedTrack(NAME, 400).css).toBe("minmax(196px,320fr)");
    expect(fittedTrack(DATE, 90).css).toBe("minmax(100px,90fr)");
    expect(fittedTrack(DATE).css).toBe("minmax(100px,110fr)");
  });

  it("shares spare room in proportion to each column's width, so columns never come out equal", () => {
    const [name, date] = fitWidths([NAME, DATE], [300, 100], 800);
    expect(name).toBeCloseTo(600);
    expect(date).toBeCloseTo(200);
  });

  it("holds a column at its least width while the others share the rest", () => {
    const [name, date] = fitWidths([NAME, DATE], [300, 100], 320);
    expect(date).toBe(100);
    expect(name).toBeCloseTo(220);
  });

  it("gives every column its least width when even those do not fit — the table scrolls", () => {
    expect(fitWidths([NAME, DATE], [300, 100], 200)).toEqual([196, 100]);
  });
});
