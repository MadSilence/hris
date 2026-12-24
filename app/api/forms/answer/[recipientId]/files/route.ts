import { withErrorMiddleware } from "@/api/middleware/errorMiddleware";
import { forwardUpload } from "@/api/utils/forwardUpload";

/** A file given as an answer to a form. */
export const POST = withErrorMiddleware(async (req, { params }: { params: Promise<{ recipientId: string }> }) => {
  const { recipientId } = await params;
  return forwardUpload(req, `/forms/answer/${recipientId}/files`);
});
