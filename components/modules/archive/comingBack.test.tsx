import { act, renderHook } from "@testing-library/react";
import { addComingBack, dropComingBack, useComingBack } from "./comingBack";

it("tells every reader of a kind what is on its way back, and nobody of another", () => {
  const forms = renderHook(() => useComingBack("FORM_UNARCHIVE"));
  const templates = renderHook(() => useComingBack("PROCESS_TEMPLATE_UNARCHIVE"));

  act(() => addComingBack("FORM_UNARCHIVE", "a"));
  expect([...forms.result.current]).toEqual(["a"]);
  expect(templates.result.current.size).toBe(0);

  act(() => dropComingBack("FORM_UNARCHIVE", "a"));
  expect(forms.result.current.size).toBe(0);
});
