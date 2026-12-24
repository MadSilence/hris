import { withErrorMiddleware } from "@/api/middleware/errorMiddleware";
import { forwardUpload } from "@/api/utils/forwardUpload";

/** A form's header picture. */
export const POST = withErrorMiddleware(async (req) => {
  return forwardUpload(req, "/forms/files/header");
});
