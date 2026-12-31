import { hrisPeopleImportService } from "@/api/modules/peopleImport/services";
import type { PeopleImportKind } from "@/api/modules/peopleImport/dto";
import { formatOf, streamBinary } from "@/api/utils/exportResponse/exportResponse";

/**
 * The kind a request names, or people by default. An unknown value is passed on as it is, so the backend refuses it in
 * its own words rather than this translator quietly importing people.
 */
const kindOf = (req: Request): PeopleImportKind =>
  (new URL(req.url).searchParams.get("kind") ?? "PEOPLE_CREATE") as PeopleImportKind;

/**
 * The client-side reads of the import, plus the upload — a route handler, not a server action, because an action's
 * body is capped at 1 MB and an import file may be 5 MB. Every other step is a server action.
 */
export class PeopleImportRoutes {
  public async getCurrent() {
    const current = await hrisPeopleImportService.getCurrent();
    return current ? Response.json(current) : new Response(null, { status: 204 });
  }

  public async getUnfinished() {
    const unfinished = await hrisPeopleImportService.getUnfinished();
    return unfinished ? Response.json(unfinished) : new Response(null, { status: 204 });
  }

  public async kinds() {
    return Response.json(await hrisPeopleImportService.kinds());
  }

  public async get(id: string) {
    return Response.json(await hrisPeopleImportService.get(id));
  }

  public async rows(req: Request, id: string) {
    const errorsOnly = new URL(req.url).searchParams.get("errorsOnly") === "true";
    return Response.json(await hrisPeopleImportService.rows(id, errorsOnly));
  }

  public async upload(req: Request) {
    const form = await req.formData();
    return Response.json(await hrisPeopleImportService.upload(form, kindOf(req)), { status: 201 });
  }

  public async template(req: Request) {
    return streamBinary(await hrisPeopleImportService.template(formatOf(req), kindOf(req)));
  }

  public async errorFile(req: Request, id: string) {
    const notImported = new URL(req.url).searchParams.get("notImported") === "true";
    return streamBinary(await hrisPeopleImportService.errorFile(id, notImported));
  }
}

export const peopleImportRoutes = new PeopleImportRoutes();
