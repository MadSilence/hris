/**
 * A cookie's attributes are its security, so each is written by one function. A route that writes a cookie by hand is
 * named here.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = path.join(__dirname, "..");
const WRITERS = ["api/modules/auth/services/sessionCookies.ts", "api/modules/companyAddress/rememberedCompany.ts"];
const WRITES_A_COOKIE = /\bcookies(\(\))?\)?\s*\.\s*(set|delete)\s*\(|["']set-cookie["']\s*,/i;

const sources = (dir: string): string[] =>
  fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
    const file = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return sources(file);
    return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [file] : [];
  });

describe("who writes a cookie", () => {
  it("sees every way of writing one", () => {
    ["res.cookies.set({", "(await cookies()).set(name", "(await cookies()).delete(name", 'headers.append("Set-Cookie", x)'].forEach((line) =>
      expect(line).toMatch(WRITES_A_COOKIE),
    );
    expect("(await cookies()).get(name)").not.toMatch(WRITES_A_COOKIE);
    WRITERS.forEach((file) => expect(fs.readFileSync(path.join(ROOT, file), "utf8")).toMatch(WRITES_A_COOKIE));
  });

  it("is only the functions that own the cookies", () => {
    const byHand = [...["app", "api", "lib", "components"].flatMap(sources), "proxy.ts"]
      .filter((file) => !WRITERS.includes(file))
      .filter((file) => WRITES_A_COOKIE.test(fs.readFileSync(path.join(ROOT, file), "utf8")));
    expect(byHand).toEqual([]);
  });
});
