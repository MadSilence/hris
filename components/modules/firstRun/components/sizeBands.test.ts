/**
 * The slider's stops are the backend's own: a number it does not know is refused on submit. Read from its enum, so
 * the check is skipped, by name, where the backend is not checked out beside this repository.
 */
import fs from "fs";
import path from "path";

import { SIZE_BANDS } from "./sizeBands";

const ENUM = path.resolve(process.cwd(), "../hris-api/src/main/java/com/example/entities/company/CompanySizeBand.java");

(fs.existsSync(ENUM) ? it : it.skip)("the size bands and their example people are the backend's (needs hris-api beside hris)", () => {
  const body = fs.readFileSync(ENUM, "utf8").split("enum CompanySizeBand {")[1].split(";")[0];
  const theirs = [...body.matchAll(/\b([A-Z][A-Z0-9_]*)\((\d+)\)/g)].map(([, value, people]) => ({ value, people: Number(people) }));

  expect(theirs).not.toEqual([]);
  expect(SIZE_BANDS.map(({ value, people }) => ({ value, people }))).toEqual(theirs);
});
