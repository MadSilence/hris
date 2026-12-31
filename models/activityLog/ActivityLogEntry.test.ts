/**
 * A filter one side alone knows is dropped in silence, and the page shows a list nobody asked for. Read from the
 * server's own record, so the check needs its checkout beside this one and is skipped where there is none.
 */
import fs from "fs";
import path from "path";
import { ACTIVITY_LOG_FILTERS } from "./ActivityLogEntry";

const SERVICE = path.resolve(
  __dirname,
  "../../../hris-api/src/main/java/com/example/features/activityLog/service/ActivityLogReadService.java",
);
const besideBackend = fs.existsSync(SERVICE);

/** The server filters by it; no page asks. */
const SERVER_ONLY = ["objectId"];

(besideBackend ? describe : describe.skip)("the log's filters (needs hris-api beside hris)", () => {
  it("are the ones the server reads", () => {
    const record = fs.readFileSync(SERVICE, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").match(/record Filters\(([^)]*)\)/)?.[1] ?? "";
    const names = record.split(",").map((component) => component.trim().split(/\s+/).at(-1));
    expect(names.length).toBeGreaterThan(10);
    expect([...ACTIVITY_LOG_FILTERS, ...SERVER_ONLY].sort()).toEqual([...names].sort());
  });
});
