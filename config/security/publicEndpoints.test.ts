/**
 * What the server opens to everybody is called from here without the browser's session: a stray one that has run out is
 * refused before the endpoint reads its own token. Read from the server's own security rules and controllers, so the
 * check needs its checkout beside this one and is skipped where there is none.
 */
import fs from "fs";
import path from "path";
import { PUBLIC_BACKEND_EXACT_PATHS, PUBLIC_BACKEND_PREFIX_PATHS, isPublicBackendPath } from "./publicBackendPaths";

const JAVA = path.resolve(__dirname, "../../../hris-api/src/main/java/com/example");
const besideBackend = fs.existsSync(JAVA);

/** Open on the server, and still not on this list: the pattern and why. */
const NOT_LISTED_ON_PURPOSE: Record<string, string> = {
  "/auth/provider/finish": "a Connect finishes in the session that started it",
  "/.well-known/jwks.json": "read by other services, never from here",
  "/operator/**": "called by the operator with a token of their own, never from here",
  "/public/neetocal/webhook": "called by the booking service, never from here",
};

const onPurpose = (at: string): boolean => Object.keys(NOT_LISTED_ON_PURPOSE).some((pattern) => covers(pattern, at));

/** On this list though the server's rules do not open them. */
const OWN_CREDENTIAL = ["/scim/v2/"];

type Rule = { method: string | null; pattern: string; open: boolean };

const rules = (): Rule[] => {
  const source = fs.readFileSync(path.join(JAVA, "security/SecurityConfig.java"), "utf8");
  return [...source.matchAll(/\.requestMatchers\(([^;]*?)\)\s*\.(permitAll|authenticated)\(\)/g)].flatMap(([, args, answer]) => {
    const method = args.match(/HttpMethod\.([A-Z]+)/)?.[1] ?? null;
    return [...args.matchAll(/"([^"]+)"/g)].map(([, pattern]) => ({ method, pattern, open: answer === "permitAll" }));
  });
};

const covers = (pattern: string, endpoint: string): boolean =>
  pattern.endsWith("/**") ? endpoint === pattern.slice(0, -3) || endpoint.startsWith(pattern.slice(0, -2)) : endpoint === pattern;

const javaFiles = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? javaFiles(full) : entry.name.endsWith("Controller.java") ? [full] : [];
  });

const paths = (args: string | undefined): string[] => {
  const found = [...(args ?? "").replace(/(?:produces|consumes|params|headers)\s*=\s*(?:\{[^}]*\}|"[^"]*"|[\w.]+)/g, "").matchAll(/"([^"]*)"/g)].map(([, p]) => p);
  return found.length ? found : [""];
};

const endpoints = (): { method: string; path: string }[] =>
  javaFiles(JAVA).flatMap((file) => {
    const source = fs.readFileSync(file, "utf8");
    const declared = source.search(/\bclass \w+/);
    const bases = paths(source.slice(0, declared).match(/@RequestMapping\(([^)]*)\)/)?.[1]);
    return [...source.slice(declared).matchAll(/@(Get|Post|Put|Patch|Delete)Mapping\b(?:\(([^)]*)\))?/g)].flatMap(([, verb, args]) =>
      bases.flatMap((base) => paths(args).map((own) => ({ method: verb.toUpperCase(), path: `${base}${own}` || "/" }))));
  });

const isOpen = (all: Rule[], { method, path: at }: { method: string; path: string }): boolean =>
  all.find((rule) => (rule.method === null || rule.method === method) && covers(rule.pattern, at))?.open ?? false;

(besideBackend ? describe : describe.skip)("the server's open endpoints (needs hris-api beside hris)", () => {
  const all = besideBackend ? rules() : [];
  const every = besideBackend ? endpoints() : [];
  const open = [...new Set(every.filter((endpoint) => isOpen(all, endpoint)).map((endpoint) => endpoint.path))].sort();

  it("are found", () => {
    expect(all.length).toBeGreaterThan(20);
    expect(open).toEqual(expect.arrayContaining(["/auth/login", "/auth/invite/accept", "/auth/provider/finish"]));
  });

  it("are called without a session, or are listed with the reason", () => {
    expect(open.filter((at) => !isPublicBackendPath(at) && !onPurpose(at))).toEqual([]);
  });

  it("are the only ones called so", () => {
    const closed = every.filter((endpoint) => !isOpen(all, endpoint)).map((endpoint) => endpoint.path);
    expect(closed.filter((at) => isPublicBackendPath(at) && !OWN_CREDENTIAL.some((own) => at.startsWith(own)))).toEqual([]);
  });

  it("leave no exception and no path here that the server no longer has", () => {
    expect(Object.keys(NOT_LISTED_ON_PURPOSE).filter((pattern) => !open.some((at) => covers(pattern, at)))).toEqual([]);
    const known = every.map((endpoint) => endpoint.path);
    expect([...PUBLIC_BACKEND_EXACT_PATHS].filter((at) => !at.startsWith("/actuator/") && !known.includes(at))).toEqual([]);
    expect([...PUBLIC_BACKEND_PREFIX_PATHS].filter((at) => !known.some((one) => one.startsWith(at)))).toEqual([]);
  });
});
