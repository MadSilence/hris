import fs from "fs";
import path from "path";
import { createHash } from "crypto";

/** The server prints a document with the same file. A change is made there first, then copied, and both tests take the new sum. */
describe("the page of a document", () => {
  it("is the server's own stylesheet", () => {
    const css = fs.readFileSync(path.join(__dirname, "..", "styles", "documentPage.css"), "utf8").replace(/\r\n/g, "\n");
    expect(createHash("sha256").update(css).digest("hex")).toBe("2e699fe4f8e8d4b64b7c9ab61162a9e86889e34b458d1779389bfbf2256004fa");
  });
});
