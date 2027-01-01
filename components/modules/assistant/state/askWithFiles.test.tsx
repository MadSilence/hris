import { act, renderHook } from "@testing-library/react";
import { AssistantProvider } from "./AssistantProvider";
import { useAssistant } from "@/components/providers/AssistantContext";

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }), usePathname: () => "/automations" }));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({ useCurrentUser: () => ({ userId: "u-files-test" }) }));

it("a question asked from a page carries its files into the chat, alone if need be", () => {
  const { result } = renderHook(() => useAssistant(), { wrapper: AssistantProvider });
  const file = { name: "checklist.txt", size: 7, type: "text/plain", text: "Day one" };
  act(() => result.current.ask("Make a template from this", [file]));
  expect(result.current.pending).toMatchObject({ text: "Make a template from this", files: [file], for: "panel" });
  act(() => result.current.ask("", [file]));
  expect(result.current.pending).toMatchObject({ text: "", files: [file] });
});
