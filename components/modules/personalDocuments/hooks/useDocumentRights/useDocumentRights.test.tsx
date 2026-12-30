import { renderHook } from "@testing-library/react";
import { useDocumentRights } from "./useDocumentRights";

let mockManagesCompany = false;
let mockEditsCompany = false;
// Held over somebody: only the answer on this person may count.
jest.mock("@/components/auth/useAccess", () => ({
  useCanAccess: (_resource: string, action: string, scope?: string) =>
    scope !== "COMPANY" || (action === "MANAGE" ? mockManagesCompany : mockEditsCompany),
}));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({ useCurrentUser: () => ({ userId: "me" }) }));

const rights = (userId: string, owner: Parameters<typeof useDocumentRights>[1]) =>
  renderHook(() => useDocumentRights(userId, owner)).result.current;

describe("useDocumentRights", () => {
  beforeEach(() => { mockManagesCompany = false; mockEditsCompany = false; });

  it("offers nothing on somebody the reader may only look at", () => {
    expect(rights("ann", { capabilities: { "PEOPLE.DOCUMENTS": ["VIEW"] } }))
      .toEqual({ isOwnSpace: false, canEdit: false, canAddFolders: false, managesFiles: false, asksOwner: false, changesVisibility: false });
  });

  it("offers what the reader may do with this person", () => {
    expect(rights("ann", { capabilities: { "PEOPLE.DOCUMENTS": ["VIEW", "EDIT", "MANAGE"] } }))
      .toEqual({ isOwnSpace: false, canEdit: true, canAddFolders: true, managesFiles: true, asksOwner: true, changesVisibility: true });
  });

  it("leaves one's own space open, and other people's files in it to a company-wide manager", () => {
    expect(rights("me", undefined)).toEqual({ isOwnSpace: true, canEdit: true, canAddFolders: true, managesFiles: false, asksOwner: false, changesVisibility: false });
    mockManagesCompany = true;
    expect(rights("me", undefined).managesFiles).toBe(true);
  });

  it("asks oneself for a file and signs one's own for whoever edits the whole company's documents", () => {
    expect(rights("me", { capabilities: { "PEOPLE.DOCUMENTS": ["VIEW", "EDIT"] } }).asksOwner).toBe(false);
    mockEditsCompany = true;
    expect(rights("me", undefined).asksOwner).toBe(true);
    expect(rights("ann", { capabilities: { "PEOPLE.DOCUMENTS": ["VIEW"] } }).asksOwner).toBe(false);
  });

  it("takes no write for an erased person", () => {
    const left = rights("ann", { erasedAt: "2026-01-01T00:00:00Z", capabilities: { "PEOPLE.DOCUMENTS": ["VIEW", "EDIT", "MANAGE"] } });
    expect(left).toMatchObject({ canEdit: false, canAddFolders: false, asksOwner: false });
  });
});
