import { PostDialogRoute } from "@/components/modules/hub/reader";

type Props = { params: Promise<{ id: string }> };

/**
 * A news post opened from inside the app: caught here, so it opens in a dialog over the page one was on. A direct load
 * is `hub/news/[id]/page.tsx`. `(...)`, not `(.)`: the latter caught a move only from `/hub`, and from elsewhere the
 * router crashed.
 */
export default async function InterceptedPostPage({ params }: Props) {
  const { id } = await params;
  return <PostDialogRoute id={id} over="page" />;
}
