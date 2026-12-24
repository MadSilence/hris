import { withErrorMiddleware } from "@/api/middleware/errorMiddleware";
import { forwardUpload } from "@/api/utils/forwardUpload";

/** A file for a note being written. */
export const POST = withErrorMiddleware(async (req, { params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  return forwardUpload(req, `/users/${id}/notes/files`);
});
