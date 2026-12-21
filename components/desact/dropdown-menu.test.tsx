import { render, screen } from "@testing-library/react";

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem } from "./dropdown-menu";

describe("DropdownMenuItem", () => {
  it("draws a dangerous item red only while it can be chosen — disabled, it greys like any other", () => {
    render(
      <DropdownMenu open>
        <DropdownMenuContent>
          <DropdownMenuItem variant="destructive" disabled>
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );

    const item = screen.getByRole("menuitem", { name: "Delete" });
    expect(item.className).toContain("data-[disabled]:text-disabled");
    expect(item.className).not.toMatch(/(^|\s)data-\[variant=destructive\]:text-danger-text/);
  });
});
