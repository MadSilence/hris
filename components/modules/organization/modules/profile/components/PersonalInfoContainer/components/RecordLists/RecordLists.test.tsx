import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";

import { EntryListEditor } from "./RecordLists";

const Harness = () => {
  const [value, setValue] = useState<unknown>([{ institution: "Kyiv" }]);
  return <EntryListEditor kind="education" value={value} onChange={setValue} />;
};

it("keeps the space typed before the next word", () => {
  render(<Harness />);
  const [institution] = screen.getAllByRole("textbox");
  fireEvent.change(institution, { target: { value: "Kyiv " } });
  expect(screen.getAllByRole("textbox")[0]).toHaveValue("Kyiv ");
});
