import { groupJobTitles, variantFor, type JobVariant } from "./rehireJobs";

const job = (id: string, name: string, level: string | null, sortOrder = 0, archived = false): JobVariant => ({
  id,
  name,
  familyId: "f1",
  familyName: "Design",
  level: level ? { id: `l-${level}`, name: level, sortOrder } : null,
  archived,
});

describe("re-hire job titles", () => {
  it("offers a title once, with its levels in order", () => {
    const titles = groupJobTitles([job("j2", "Designer", "Senior", 2), job("j1", "Designer", "Junior", 1)], null);
    expect(titles).toHaveLength(1);
    expect(titles[0].variants.map((v) => v.id)).toEqual(["j1", "j2"]);
  });

  it("leaves out an archived job unless the person held it", () => {
    const jobs = [job("j1", "Designer", null, 0, true), job("j2", "Writer", null)];
    expect(groupJobTitles(jobs, null).map((t) => t.name)).toEqual(["Writer"]);
    expect(groupJobTitles(jobs, "j1").map((t) => t.name)).toEqual(["Designer", "Writer"]);
  });

  it("keeps the chosen level when the new title has it, else the unlevelled job, else the first level", () => {
    const [designer] = groupJobTitles([job("a", "Designer", null), job("b", "Designer", "Senior", 2)], null);
    expect(variantFor(designer, "l-Senior").id).toBe("b");
    expect(variantFor(designer, "l-Lead").id).toBe("a");
    const [writer] = groupJobTitles([job("c", "Writer", "Senior", 2), job("d", "Writer", "Junior", 1)], null);
    expect(variantFor(writer, null).id).toBe("d");
  });
});
