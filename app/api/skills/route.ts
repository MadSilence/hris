import { typeahead } from "@/api/modules/publicProfile/routes/typeahead";
import { hrisApiPublicProfileService } from "@/api/modules/publicProfile/services";

/** The company's skills, with how many people the reader may see have each. */
export const GET = typeahead((query, limit) => hrisApiPublicProfileService.skills(query, limit));
