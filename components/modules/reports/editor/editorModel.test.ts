import {
  autoStep,
  chartOf,
  chartsThatFit,
  emptySettings,
  fromDefinition,
  listWhen,
  isComplete,
  toDefinition,
  withMeasure,
  type EditorSettings,
  type MeasureFacts,
} from "./editorModel";

const TODAY = "2026-12-10";
const STOCK: MeasureFacts = { kind: "STOCK", percent: false };
const FLOW: MeasureFacts = { kind: "FLOW", percent: false };
const RATE: MeasureFacts = { kind: "FLOW", percent: true };

const headcount = (patch: Partial<EditorSettings> = {}): EditorSettings => ({
  ...withMeasure(emptySettings(TODAY), { dataset: "PEOPLE", id: "headcount" }, STOCK),
  ...patch,
});

describe("the editor's settings and the report they make", () => {
  it("a blank report is not complete and makes no definition", () => {
    const blank = emptySettings(TODAY);
    expect(isComplete(blank)).toBe(false);
    expect(toDefinition(blank, null)).toBeNull();
  });

  it("a headcount on one day is counted as of that day", () => {
    const definition = toDefinition(headcount(), STOCK);
    expect(definition?.shape).toBe("AGGREGATE");
    expect(definition?.time).toEqual({ mode: "AS_OF", asOf: { relative: "TODAY" } });
    expect(definition?.measures).toEqual([{ id: "headcount" }]);
  });

  it("hires are always counted over a period, and the period's length picks the step", () => {
    const settings = withMeasure(emptySettings(TODAY), { dataset: "PEOPLE", id: "hires" }, FLOW);
    expect(settings.when.kind).toBe("PERIOD");
    const definition = toDefinition(settings, FLOW);
    expect(definition?.time?.mode).toBe("RANGE");
    expect(definition?.time?.range?.step).toBe("MONTH");
    expect(autoStep({ ...settings.when, period: "LAST_30_DAYS" })).toBe("WEEK");
  });

  it("the last 30 days is today less 29 days, to today", () => {
    const settings = withMeasure(emptySettings(TODAY), { dataset: "PEOPLE", id: "hires" }, FLOW);
    const definition = toDefinition({ ...settings, when: { ...settings.when, period: "LAST_30_DAYS" } }, FLOW);
    expect(definition?.time?.range?.from).toEqual({ relative: "TODAY", offset: "-P29D" });
    expect(definition?.time?.range?.to).toEqual({ relative: "TODAY" });
  });

  it("a second split stands only on one day", () => {
    const split = { kind: "FIELD" as const, field: "sys:department" };
    const thenBy = { kind: "FIELD" as const, field: "sys:office" };
    const onDay = toDefinition(headcount({ split, thenBy }), STOCK);
    expect(onDay?.groupBy?.map((d) => d.field)).toEqual(["sys:department", "sys:office"]);
    const overPeriod = toDefinition(headcount({ split, thenBy, when: { ...headcount().when, kind: "PERIOD" } }), STOCK);
    expect(overPeriod?.groupBy?.map((d) => d.field)).toEqual(["sys:department"]);
  });

  it("offers only the charts that fit: a rate is never stacked or a donut", () => {
    const split = { kind: "FIELD" as const, field: "sys:department" };
    expect(chartsThatFit(headcount({ split }), STOCK)).toContain("DONUT");
    expect(chartsThatFit(headcount({ split }), RATE)).not.toContain("DONUT");
    expect(chartsThatFit(headcount(), STOCK)).toEqual(["NUMBER"]);
    expect(chartsThatFit(headcount({ split: { kind: "FIELD", field: "sys:person" } }), STOCK)).toEqual(["TABLE"]);
  });

  it("Number picked over a split is the number alone: the split leaves the definition", () => {
    const split = { kind: "FIELD" as const, field: "sys:department" };
    expect(toDefinition(headcount({ split, chart: "NUMBER" }), STOCK)?.groupBy).toBeNull();
    expect(toDefinition(headcount({ split, chart: "DONUT" }), STOCK)?.groupBy?.map((d) => d.field)).toEqual(["sys:department"]);
  });

  it("a picked chart that no longer fits falls back to the first that does", () => {
    const split = { kind: "FIELD" as const, field: "sys:department" };
    expect(chartOf(headcount({ split, chart: "DONUT" }), STOCK)).toBe("DONUT");
    expect(chartOf(headcount({ chart: "DONUT" }), STOCK)).toBe("NUMBER");
  });

  it("reads back what it wrote", () => {
    const split = { kind: "FIELD" as const, field: "sys:department" };
    const settings = headcount({ split, compare: { preset: "YEAR", date: TODAY } });
    const back = fromDefinition(toDefinition(settings, STOCK), TODAY);
    expect(back.measure).toEqual({ dataset: "PEOPLE", id: "headcount" });
    expect(back.split).toMatchObject({ kind: "FIELD", field: "sys:department" });
    expect(back.compare.preset).toBe("YEAR");
    expect(back.when.kind).toBe("DAY");
  });

  it("a new measure from another dataset clears the splits", () => {
    const settings = headcount({ split: { kind: "FIELD", field: "sys:department" } });
    const next = withMeasure(settings, { dataset: "TIME_OFF", id: "absence_days" }, FLOW);
    expect(next.split).toBeNull();
    expect(next.when.kind).toBe("PERIOD");
  });
});

describe("a list of what changed", () => {
  const CHANGES = {
    definitionVersion: 1,
    dataset: "PEOPLE",
    shape: "CHANGES",
    columns: ["sys:job", "sys:department"],
    time: { mode: "RANGE", range: { from: { relative: "TODAY", offset: "-P29D" }, to: { relative: "TODAY" } } },
    limit: 200,
    chart: { type: "TABLE" },
  } as unknown as Parameters<typeof fromDefinition>[0];

  it("opens as the table it is, without anything to count", () => {
    const settings = fromDefinition(CHANGES, TODAY);
    expect(chartsThatFit(settings, null, CHANGES)).toEqual(["TABLE"]);
    expect(toDefinition(settings, null, CHANGES)).toMatchObject({ shape: "CHANGES", columns: CHANGES!.columns, time: CHANGES!.time, limit: 200 });
  });

  it("lists the period picked", () => {
    const settings = fromDefinition(CHANGES, TODAY);
    settings.when = { ...settings.when, period: "THIS_YEAR" };
    expect(toDefinition(settings, null, CHANGES)?.time?.range?.from).toEqual({ relative: "START_OF_THIS_YEAR" });
  });
});

describe("a list of people", () => {
  const PEOPLE = { dataset: "PEOPLE", shape: "TABLE", columns: ["sys:job"], time: { mode: "LIVE" } } as unknown as Parameters<typeof fromDefinition>[0];

  it("is read on the day picked, and left as it was written until one is", () => {
    const settings = fromDefinition(PEOPLE, TODAY);
    expect(listWhen(PEOPLE)).toBe("DAY");
    expect(toDefinition(settings, null, PEOPLE)?.time).toEqual({ mode: "LIVE" });

    const past = { ...settings, when: { ...settings.when, day: "END_OF_LAST_YEAR" as const } };
    expect(toDefinition(past, null, PEOPLE)).toMatchObject({ shape: "TABLE", columns: ["sys:job"], time: { mode: "AS_OF", asOf: { relative: "END_OF_LAST_YEAR" } } });
    expect(fromDefinition(toDefinition(past, null, PEOPLE), TODAY).when.day).toBe("END_OF_LAST_YEAR");
  });
});

describe("a report on public holidays", () => {
  const holidays = (patch: Partial<EditorSettings> = {}): EditorSettings => ({
    ...withMeasure({ ...emptySettings(TODAY), when: { ...emptySettings(TODAY).when, kind: "PERIOD" } }, { dataset: "PUBLIC_HOLIDAYS", id: "holiday_days" }, STOCK),
    ...patch,
  });

  it("reads every day the calendars hold, for no population, whatever was picked for people before", () => {
    const definition = toDefinition(
      holidays({
        people: { some: true, filters: [{ field: "sys:department", op: "eq", value: "x" }], includeInactive: true },
        compare: { preset: "YEAR", date: TODAY },
        split: { kind: "FIELD", field: "holiday:calendar" },
        thenBy: { kind: "FIELD", field: "holiday:year" },
      }),
      STOCK,
    );
    expect(definition?.dataset).toBe("PUBLIC_HOLIDAYS");
    expect(definition?.shape).toBe("AGGREGATE");
    expect(definition?.time).toEqual({ mode: "LIVE" });
    expect(definition?.population).toBeNull();
    expect(definition?.groupBy).toEqual([{ field: "holiday:calendar" }, { field: "holiday:year" }]);
  });

  it("is ready as soon as something is counted, and is never drawn over time", () => {
    const settings = holidays({ split: { kind: "FIELD", field: "holiday:calendar" } });
    expect(isComplete(settings)).toBe(true);
    expect(chartsThatFit(settings, STOCK)).not.toContain("MULTI_LINE");
  });
});
