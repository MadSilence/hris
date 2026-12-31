import { typeahead } from "@/api/modules/publicProfile/routes/typeahead";
import { hrisApiPublicProfileService } from "@/api/modules/publicProfile/services";

/** Cities to be based in, with their country and time zone. */
export const GET = typeahead((query, limit) => hrisApiPublicProfileService.cities(query, limit));
