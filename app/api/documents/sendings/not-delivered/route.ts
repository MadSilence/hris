import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiDocumentSendingsService } from "@/api/modules/documentSendings/services";

export const GET = apiRequestWrapper(async () => Response.json(await hrisApiDocumentSendingsService.notDelivered()));
