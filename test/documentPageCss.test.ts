import fs from "fs";
import path from "path";
import { createHash } from "crypto";

const read = (file: string) => fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const OURS = path.join(__dirname, "..", "styles", "documentPage.css");
const SERVERS = path.resolve(__dirname, "../../hris-api/src/main/resources/documents/document-page.css");

/** The server prints a document with the same file. A change is made there first, then copied, and both tests take the new sum. */
describe("the page of a document", () => {
  it("is the stylesheet both sides agreed on", () => {
    expect(createHash("sha256").update(read(OURS)).digest("hex")).toBe("2e699fe4f8e8d4b64b7c9ab61162a9e86889e34b458d1779389bfbf2256004fa");
  });

  (fs.existsSync(path.resolve(__dirname, "../../hris-api")) ? it : it.skip)("is the server's own (needs hris-api beside hris)", () => {
    expect(read(OURS)).toBe(read(SERVERS));
  });
});
