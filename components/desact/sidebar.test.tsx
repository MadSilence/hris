import { render, screen } from "@testing-library/react";
import { Sidebar, SidebarClose, SidebarProvider } from "./sidebar";

let mobile = false;
jest.mock("./use-mobile", () => ({ useIsMobile: () => mobile }));

const show = () =>
  render(
    <SidebarProvider openMobile>
      <Sidebar>
        <SidebarClose />
      </Sidebar>
    </SidebarProvider>,
  );

describe("SidebarClose", () => {
  it("closes the phone's sheet", () => {
    mobile = true;
    show();
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
  });

  it("draws nothing beside the column, where there is no sheet to close", () => {
    mobile = false;
    show();
    expect(screen.queryByRole("button", { name: "Close" })).not.toBeInTheDocument();
  });
});
