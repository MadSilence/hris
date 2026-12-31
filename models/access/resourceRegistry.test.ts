import { readFileSync } from "fs";
import { join } from "path";
import { GRANTABLE_RESOURCE_GROUPS, RESOURCE_GROUPS } from "./resourceRegistry";

/**
 * The backend owns which resources exist; this catalogue owns their labels. When the lists drift, the permissions
 * matrix silently stops showing what the backend added. Reading the Java source is crude, but it fails at the drift.
 */
const REGISTRY_JAVA = join(
  __dirname,
  "../../../hris-api/src/main/java/com/example/security/access/ResourceRegistry.java",
);

/** The registry's source with a code kept in a constant put back as text. */
function registrySource(): string {
  let source = readFileSync(REGISTRY_JAVA, "utf8");
  for (const [, name, code] of source.matchAll(/static final String (\w+)\s*=\s*"([A-Z._]+)";/g)) {
    source = source.replaceAll(`new ResourceDefinition(${name},`, `new ResourceDefinition("${code}",`);
  }
  return source;
}

function backendResourceCodes(): string[] {
  const source = registrySource();
  return [...source.matchAll(/new ResourceDefinition\("([A-Z._]+)"/g)]
    .map((match) => match[1])
    .sort();
}

type BackendResource = { actions: string[]; scopes: string[]; ownerOnly: boolean };

/** Each resource's actions, scopes and owner-only flag, read from the Java constants they are built from. */
function backendResources(): Record<string, BackendResource> {
  const source = registrySource();
  const sets: Record<string, string[]> = {};
  for (const match of source.matchAll(/static final Set<(?:Action|Scope)>\s+(\w+)\s*=\s*Set\.of\(([^;]*?)\);/g)) {
    sets[match[1]] = [...match[2].matchAll(/(?:Action|Scope)\.(\w+)/g)].map((m) => m[1]).sort();
  }
  const resources: Record<string, BackendResource> = {};
  for (const match of source.matchAll(
    /new ResourceDefinition\("([A-Z._]+)",\s*"[^"]*",\s*(\w+),\s*(\w+)(?:,\s*(true|false))?\)/g,
  )) {
    resources[match[1]] = {
      actions: sets[match[2]],
      scopes: sets[match[3]],
      ownerOnly: match[4] === "true",
    };
  }
  return resources;
}

describe("resource catalogue", () => {
  it("offers each resource the actions, scopes and owner-only flag the backend gives it", () => {
    const backend = backendResources();
    for (const resource of RESOURCE_GROUPS.flatMap((group) => group.resources)) {
      expect({
        code: resource.code,
        actions: [...resource.supportedActions].sort(),
        scopes: [...resource.supportedScopes].sort(),
        ownerOnly: resource.ownerOnly === true,
      }).toEqual({ code: resource.code, ...backend[resource.code] });
    }
  });

  it("never offers an owner-only resource to a role", () => {
    const grantable = GRANTABLE_RESOURCE_GROUPS.flatMap((group) => group.resources);
    expect(grantable.some((resource) => resource.ownerOnly)).toBe(false);
    expect(grantable.map((resource) => resource.code)).not.toContain("SETTINGS.BILLING");
  });

  it("lists exactly the resources the backend registry defines", () => {
    const frontend = RESOURCE_GROUPS.flatMap((group) => group.resources)
      .map((resource) => resource.code)
      .sort();

    expect(frontend).toEqual(backendResourceCodes());
  });

  it("has no duplicate codes across groups", () => {
    const codes = RESOURCE_GROUPS.flatMap((group) => group.resources).map((r) => r.code);
    expect(new Set(codes).size).toBe(codes.length);
  });

  it("gives every resource at least one action and one scope", () => {
    for (const resource of RESOURCE_GROUPS.flatMap((group) => group.resources)) {
      expect(resource.supportedActions.length).toBeGreaterThan(0);
      expect(resource.supportedScopes.length).toBeGreaterThan(0);
    }
  });
});
