import { render, screen } from "@testing-library/react";

import { Combobox } from "@/components/ui/Combobox";
import type { FieldDTO } from "@/models/user/fields";
import { partialMock } from "@/test/types";
import { optionChip } from "./optionChip";

const status = partialMock<FieldDTO>({
  id: "sys:status",
  options: [{ id: "PROSPECTIVE", value: "PROSPECTIVE", label: "Joining" }, { id: "ACTIVE", value: "ACTIVE", label: "Active" }],
});
const shirt = partialMock<FieldDTO>({ id: "attr:1", options: [{ id: "opt:1", value: "Large", color: "teal" }, { id: "opt:2", value: "Small" }] });

describe("optionChip", () => {
  it("draws a status with its chip and a coloured option as its tag", () => {
    const { container } = render(<>{optionChip(status, "PROSPECTIVE")}{optionChip(shirt, "opt:1")}</>);
    expect(container.querySelector('[data-slot="status-badge"]')).toHaveAttribute("data-status", "scheduled");
    expect(container.querySelector('[data-slot="tag"]')).toHaveTextContent("Large");
  });

  it("leaves a plain option to its name", () => {
    expect(optionChip(shirt, "opt:2")).toBeUndefined();
    expect(optionChip(null, "ACTIVE")).toBeUndefined();
  });

  it("shows the picked value's chip on the closed field", () => {
    const options = status.options!.map((o) => ({ value: o.id, label: o.label!, chip: optionChip(status, o.id) }));
    const { container } = render(<Combobox options={options} value="ACTIVE" onChange={jest.fn()} aria-label="Value" />);
    expect(container.querySelector('[data-slot="status-badge"]')).toHaveTextContent("Active");
    expect(screen.getByRole("combobox")).toHaveValue("");
  });
});
