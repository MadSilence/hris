import { render, screen } from "@testing-library/react";
import type { Place } from "@/models/place";
import { PlacesList } from "./PlacesList";

jest.mock("@/components/auth/useAccess", () => ({ useAccess: () => ({ access: {} }) }));
jest.mock("@/models/access", () => ({ ...jest.requireActual("@/models/access"), canAccess: () => true }));
jest.mock("@/components/modules/settings/shared/unitLifecycle", () => ({ useRefreshUnits: () => jest.fn() }));
jest.mock("@/components/modules/archive", () => ({ useUnarchiveWithUndo: () => ({ back: new Set(), busy: false, start: jest.fn() }) }));
jest.mock("@/components/modules/settings/modules/office/hooks/useOffice", () => ({ useOffice: () => ({ data: [] }) }));
jest.mock("@/components/modules/settings/modules/legalEntity/hooks/useLegalEntity", () => ({ useLegalEntity: () => ({ data: [] }) }));

const show = (rows: Place[] | undefined) =>
  render(
    <PlacesList
      kind="offices"
      rows={rows}
      error={new Error("Broken")}
      onRetry={jest.fn()}
      columns={[]}
      cells={() => null}
      searched={() => []}
      onAdd={jest.fn()}
    />,
  );

describe("the list of offices", () => {
  it("keeps the offices already read when reading them again fails", () => {
    show([{ id: "vno", name: "Vilnius office", archived: false } as Place]);
    expect(screen.getByRole("link", { name: "Vilnius office" })).toBeInTheDocument();
  });

  it("says it failed when there is nothing to keep", () => {
    show(undefined);
    expect(screen.getByRole("button", { name: /Try again/ })).toBeInTheDocument();
  });
});
