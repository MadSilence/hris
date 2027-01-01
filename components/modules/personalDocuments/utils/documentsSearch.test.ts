import type { DocumentDTO } from "@/api/modules/documents/dto";
import { partialMock } from "@/test/types";
import { filterDocumentsFiles } from "./documentsSearch";

const files = ["Contract.pdf", "Certificate.pdf", "Passport scan"].map((name) => partialMock<DocumentDTO>({ name, mimeType: "application/pdf" }));
const found = (search: string) => filterDocumentsFiles(files, search).map((file) => file.name);

it("looks in the name, not in the file's type, which nobody sees", () => {
  expect(found("cat")).toEqual(["Certificate.pdf"]);
  expect(found("app")).toEqual([]);
  expect(found(" PDF ")).toEqual(["Contract.pdf", "Certificate.pdf"]);
  expect(found("")).toHaveLength(3);
});
