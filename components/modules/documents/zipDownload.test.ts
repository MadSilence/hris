import { showActionError } from "@/lib/errors/errorToast";
import { ZIP_FILES, zipDownload } from "./zipDownload";

jest.mock("@/lib/errors/errorToast", () => ({ showActionError: jest.fn() }));

const words = { label: "Download", tooMany: "Download up to 100 files at a time" };
const ids = (n: number) => Array.from({ length: n }, () => "00000000-0000-4000-8000-000000000000");

it("is an address the server takes, with as many files as a zip may hold", () => {
  const { href } = zipDownload(ids(ZIP_FILES), words);
  expect(href).toContain("/api/documents/batch/zip?ids=");
  // A request's head has eight kilobytes for the address, the cookies and everything else.
  expect(href!.length).toBeLessThan(5_000);
});

it("with one more leads nowhere, and says why", () => {
  const action = zipDownload(ids(ZIP_FILES + 1), words);
  expect(action.href).toBeUndefined();
  expect(action.tooltip).toBe(words.tooMany);
  action.onClick!();
  expect(showActionError).toHaveBeenCalledWith({ errorMessage: words.tooMany });
});
