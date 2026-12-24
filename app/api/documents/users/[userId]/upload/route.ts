import { withErrorMiddleware } from "@/api/middleware/errorMiddleware";
import { forwardUpload } from "@/api/utils/forwardUpload";

/** A file for a person's Documents. */
export const POST = withErrorMiddleware(async (req, { params }: { params: Promise<{ userId: string }> }) => {
  const { userId } = await params;
  return forwardUpload(req, `/documents/users/${userId}/upload`);
});
