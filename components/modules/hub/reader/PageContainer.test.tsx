import { render, screen } from "@testing-library/react";
import { partialMock } from "@/test/types";
import type { HubPage } from "@/models/hub";
import { PageContainer } from "./PageContainer";

jest.mock("../actions", () => ({ agreeToPageAction: jest.fn() }));
jest.mock("../document", () => ({
  HubDocumentView: ({ changedBlockIds }: { changedBlockIds: string[] }) => <output aria-label="changed blocks">{changedBlockIds.join(",")}</output>,
}));
jest.mock("./AgreeBar", () => ({ AgreeBar: () => null }));
jest.mock("../shared", () => ({
  firstNameOf: () => "Anna",
  HubBreadcrumbs: () => null,
  HubPage: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  HubReadError: () => null,
  hubIcon: () => [],
  IconTile: () => null,
  LoadingBlock: () => null,
  PersonAvatar: () => null,
  SaveButton: () => null,
  useAudienceLabel: () => () => "Everyone",
  useHubDates: () => ({ short: () => "1 Dec" }),
}));
const mockPage: { current: unknown } = { current: null };
jest.mock("../hooks", () => ({
  useHubPage: () => ({ data: mockPage.current, isLoading: false, isError: false }),
  useInvalidateHub: () => jest.fn(),
}));

const page = (over: Partial<HubPage>): HubPage =>
  partialMock<HubPage>({
    id: "p1",
    sectionName: null,
    title: "Rules",
    body: "",
    readMinutes: 1,
    owner: null,
    versionNo: 2,
    updatedAt: null,
    audienceLabel: "EVERYONE",
    mustRead: true,
    revisionId: "r2",
    request: null,
    agreement: { versionNo: 1, agreedAt: "2026-11-01T09:00:00Z" },
    whatChanged: [],
    changedBlockIds: ["b2"],
    preview: false,
    canChange: false,
    ...over,
  });

describe("What changed on a page", () => {
  it("marks the changed blocks when the editor wrote no points, and keeps them after the reader agrees", () => {
    mockPage.current = page({});
    const { rerender } = render(<PageContainer id="p1" />);
    expect(screen.getByLabelText("changed blocks")).toHaveTextContent("b2");
    expect(screen.queryByText(/changed/i)).not.toBeInTheDocument();

    mockPage.current = page({ agreement: { versionNo: 2, agreedAt: "2026-12-01T09:00:00Z" }, changedBlockIds: [] });
    rerender(<PageContainer id="p1" />);
    expect(screen.getByLabelText("changed blocks")).toHaveTextContent("b2");
  });

  it("marks nothing for a reader who never agreed to an older version", () => {
    mockPage.current = page({ agreement: null });
    render(<PageContainer id="p1" />);
    expect(screen.getByLabelText("changed blocks")).toBeEmptyDOMElement();
  });
});
