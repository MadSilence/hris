import fs from "fs";
import path from "path";
import { MAX_FILE_MB, UPLOAD_CEILING_MB } from "./uploadCeiling";

const SERVER = path.resolve(__dirname, "../../hris-api/src/main/resources/application.yml");

/** Raised on one side only, a large file breaks the form instead of being called too large. */
(fs.existsSync(SERVER) ? describe : describe.skip)("the upload ceiling (needs hris-api beside hris)", () => {
  it("is the server's", () => {
    const yml = fs.readFileSync(SERVER, "utf8");
    const read = (key: string) => Number(yml.match(new RegExp(`${key}: (\\d+)MB`))?.[1]);
    expect(read("max-file-size")).toBe(UPLOAD_CEILING_MB);
    expect(read("max-request-size")).toBe(UPLOAD_CEILING_MB);
    expect(MAX_FILE_MB).toBeLessThan(UPLOAD_CEILING_MB);
  });
});
