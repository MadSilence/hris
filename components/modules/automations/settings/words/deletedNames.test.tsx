import { renderHook } from "@testing-library/react";
import { useAutomationWords } from "./useAutomationWords";

let mockIsRead = true;
const mockFields = [
  { id: "sys:team", label: "Team", type: "REFERENCE", valueSource: "teams" },
  { id: "sys:manager", label: "Manager", type: "REFERENCE", valueSource: "people" },
];

jest.mock("@/components/clients/apiClient", () => ({ internalApiClient: { get: jest.fn() } }));
jest.mock("swr", () => ({ __esModule: true, default: () => ({ data: undefined, isLoading: false }) }));
jest.mock("@/components/auth/useAccess", () => ({ useAccess: () => ({ access: null }) }));
jest.mock("@/models/access", () => ({ ...jest.requireActual("@/models/access"), canAccess: () => true }));
jest.mock("../../hooks", () => ({ ...jest.requireActual("../../hooks"), useAutomationCatalog: () => ({ data: undefined }) }));
jest.mock("@/components/modules/forms/hooks", () => ({ useFormsById: () => [] }));
jest.mock("@/components/modules/organization/hooks/useUserFields", () => ({ useUserFields: () => ({ data: mockFields }) }));
jest.mock("@/components/hooks/useReferenceOptions", () => ({
  useReferenceOptions: (source: string) => ({ known: mockIsRead && source === "teams" ? [{ id: "t1", label: "Mobile" }] : [], isRead: mockIsRead }),
}));

const said = (field: string, values: string[]) =>
  renderHook(() => useAutomationWords()).result.current.conditionsText({ filters: [{ field, op: "in", values }], excludeUserIds: [] });

describe("the values of a condition", () => {
  beforeEach(() => { mockIsRead = true; });

  it("a deleted record is called one, never by its id", () => {
    expect(said("sys:team", ["t1", "gone-id"])).toMatch(/Mobile or something deleted$/);
  });

  it("a field that was deleted is called one, never by its code", () => {
    expect(said("attr:f82ed1a2", ["1"])).toMatch(/a deleted or hidden field/);
  });

  it("a name that could not be read is not called deleted", () => {
    mockIsRead = false;
    expect(said("sys:team", ["t1"])).toMatch(/…$/);
  });

  it("a person is a person, not an id", () => {
    expect(said("sys:manager", ["u1"])).toMatch(/a person$/i);
  });
});
