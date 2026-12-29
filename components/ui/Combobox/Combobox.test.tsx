import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";

import { Combobox } from "./Combobox";

describe("Combobox", () => {
  const options = [
    { value: "de", label: "Germany" },
    { value: "fr", label: "France" },
    { value: "fi", label: "Finland" },
  ];

  const Harness: React.FC<{ onChange?: (v: string | null) => void }> = ({ onChange }) => {
    const [value, setValue] = React.useState<string | null>("de");
    return (
      <Combobox
        aria-label="Country"
        placeholder="Select a country"
        options={options}
        value={value}
        onChange={(v) => {
          setValue(v);
          onChange?.(v);
        }}
      />
    );
  };

  const field = () => screen.getByRole("combobox", { name: "Country" });

  it("types into the field itself and narrows the list, with the typed letters bold", () => {
    render(<Harness />);
    fireEvent.click(field());
    expect(screen.queryByPlaceholderText("Search")).not.toBeInTheDocument();

    fireEvent.change(field(), { target: { value: "fr" } });

    // jsdom's name computation puts a space at the bold span, so the row is read by its text.
    const rows = screen.getAllByRole("option");
    expect(rows).toHaveLength(1);
    expect(rows[0]).toHaveTextContent("France");
    expect(rows[0].querySelector(".font-semibold")).toHaveTextContent("Fr");
  });

  it("keeps a search-only option out of the list until something is typed, unless it is the chosen one", () => {
    const many = [...options, { value: "va", label: "Vatican City", searchOnly: true }, { value: "sm", label: "San Marino", searchOnly: true }];
    const { rerender } = render(<Combobox aria-label="Country" options={many} value={null} onChange={jest.fn()} />);
    fireEvent.click(field());
    expect(screen.getAllByRole("option")).toHaveLength(3);
    fireEvent.change(field(), { target: { value: "vat" } });
    expect(screen.getAllByRole("option")).toHaveLength(1);
    expect(screen.getByRole("option")).toHaveTextContent("Vatican City");

    fireEvent.change(field(), { target: { value: "" } });
    rerender(<Combobox aria-label="Country" options={many} value="va" onChange={jest.fn()} />);
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Germany", "France", "Finland", "Vatican City"]);
  });

  it("says Nothing found when nothing matches", () => {
    render(<Harness />);
    fireEvent.change(field(), { target: { value: "zzz" } });
    expect(screen.getByText("Nothing found")).toBeInTheDocument();
    expect(screen.queryByRole("option")).not.toBeInTheDocument();
  });

  it("restores the last value on Esc", () => {
    const onChange = jest.fn();
    render(<Harness onChange={onChange} />);
    fireEvent.change(field(), { target: { value: "fin" } });
    fireEvent.keyDown(field(), { key: "Escape" });

    expect(field()).toHaveValue("Germany");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("picks the highlighted option on Enter, and the arrows move", () => {
    const onChange = jest.fn();
    render(<Harness onChange={onChange} />);
    fireEvent.change(field(), { target: { value: "f" } });
    fireEvent.keyDown(field(), { key: "ArrowDown" });
    fireEvent.keyDown(field(), { key: "Enter" });

    expect(onChange).toHaveBeenLastCalledWith("fi");
    expect(field()).toHaveValue("Finland");
  });
  // Regression: "Add a condition" opened the new row's field list with the focus left on the page.
  it("lands Enter on the option that begins with what is typed, not on one listed above that only has it inside", () => {
    const onChange = jest.fn();
    const near = [{ value: "bq", label: "Caribbean Netherlands" }, { value: "nl", label: "Netherlands" }];
    render(<Combobox aria-label="Country" options={near} value={null} onChange={onChange} />);
    fireEvent.click(field());
    fireEvent.change(field(), { target: { value: "nether" } });
    fireEvent.keyDown(field(), { key: "Enter" });
    expect(onChange).toHaveBeenCalledWith("nl");
  });

  it("takes the focus when it is opened from outside, so typing searches", () => {
    const Outside: React.FC = () => {
      const [open, setOpen] = React.useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>Add a condition</button>
          <Combobox aria-label="Country" options={options} value={null} onChange={() => {}} open={open} onOpenChange={setOpen} />
        </>
      );
    };
    render(<Outside />);
    fireEvent.click(screen.getByRole("button", { name: "Add a condition" }));
    expect(field()).toHaveFocus();
  });

  describe("special choices", () => {
    const withNone = [{ value: "none", label: "Not set", special: true }, ...options];

    it("keeps them last whatever is typed, and Enter never lands on one by accident", () => {
      const onChange = jest.fn();
      render(<Combobox aria-label="Country" options={withNone} value={null} onChange={onChange} />);
      fireEvent.focus(field());
      expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Germany", "France", "Finland", "Not set"]);

      fireEvent.change(field(), { target: { value: "zzz" } });
      expect(screen.getByText("Nothing found")).toBeInTheDocument();
      expect(screen.getAllByRole("option")).toHaveLength(1);
      fireEvent.keyDown(field(), { key: "Enter" });
      expect(onChange).not.toHaveBeenCalled();
    });

    it("picks one that is typed by name", () => {
      const onChange = jest.fn();
      render(<Combobox aria-label="Country" options={withNone} value={null} onChange={onChange} />);
      fireEvent.change(field(), { target: { value: "not" } });
      fireEvent.keyDown(field(), { key: "Enter" });
      expect(onChange).toHaveBeenCalledWith("none");
    });
  });

  it("leaves the searching to a caller that asks for the typed text", () => {
    const onQueryChange = jest.fn();
    render(<Combobox aria-label="Country" options={options} value={null} onChange={() => {}} onQueryChange={onQueryChange} />);
    fireEvent.change(field(), { target: { value: "zz" } });
    expect(onQueryChange).toHaveBeenLastCalledWith("zz");
    expect(screen.getAllByRole("option")).toHaveLength(3);

    fireEvent.keyDown(field(), { key: "Escape" });
    expect(onQueryChange).toHaveBeenLastCalledWith("");
  });

  it("stays closed when locked, and says why once for a press", () => {
    const onLocked = jest.fn();
    render(<Combobox aria-label="Country" options={options} value="de" onChange={() => {}} onLocked={onLocked} />);
    fireEvent.focus(field());
    expect(onLocked).not.toHaveBeenCalled();
    fireEvent.click(field());
    expect(onLocked).toHaveBeenCalledTimes(1);
    expect(field()).toHaveValue("Germany");
    expect(screen.queryByRole("option")).not.toBeInTheDocument();
  });
});
