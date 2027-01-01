/**
 * @jest-environment node
 */
import { hrisApiLifecycleService } from "@/api/modules/lifecycle/services";
import { hrisApiSigningService } from "@/api/modules/signing/services";
import { BackendUnavailableError, NotFoundError, ValidationError } from "@/components/clients/exceptions";
import { POST as handbookImage } from "../public/preboarding/pages/[pageId]/files/[fileId]/route";
import { POST as joinerFile } from "../public/preboarding/files/[fileId]/route";
import { POST as copy } from "./copy/route";
import { POST as pdf } from "./pdf/route";

jest.mock("@/api/modules/signing/services", () => ({ hrisApiSigningService: { guestCopy: jest.fn(), pdf: jest.fn() } }));
jest.mock("@/api/modules/lifecycle/services", () => ({
  hrisApiLifecycleService: { preboardingFile: jest.fn(), preboardingHandbookImage: jest.fn() },
}));

const asked = (body: unknown) => new Request("http://localhost/x", { method: "POST", body: JSON.stringify(body) });
const routes: [string, jest.Mock, () => Promise<Response>][] = [
  ["a guest's signed copy", hrisApiSigningService.guestCopy as jest.Mock, () => copy(asked({ token: "t" }))],
  ["the document being signed", hrisApiSigningService.pdf as jest.Mock, () => pdf(asked({ party: { kind: "guest", token: "t" } }))],
  ["a joiner's file", hrisApiLifecycleService.preboardingFile as jest.Mock, () => joinerFile(asked({ token: "t" }), { params: Promise.resolve({ fileId: "f" }) })],
  ["a handbook image", hrisApiLifecycleService.preboardingHandbookImage as jest.Mock, () => handbookImage(asked({ token: "t" }), { params: Promise.resolve({ pageId: "p", fileId: "f" }) })],
];

describe.each(routes)("%s", (_name, backend, call) => {
  it("is not there for any refusal, whatever the reason", async () => {
    for (const refusal of [new NotFoundError("x", { status: 404 }), new ValidationError("x", { status: 422 })]) {
      backend.mockRejectedValue(refusal);
      expect((await call()).status).toBe(404);
    }
  });

  it("is not called gone while the server is down", async () => {
    backend.mockRejectedValue(new BackendUnavailableError("down"));
    expect((await call()).status).toBe(503);
  });

  it("comes through when it is there", async () => {
    backend.mockResolvedValue(new Response("file"));
    const answer = await call();
    expect(answer.status).toBe(200);
    expect(await answer.text()).toBe("file");
  });
});
