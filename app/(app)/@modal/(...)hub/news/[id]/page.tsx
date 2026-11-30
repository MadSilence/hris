import { PostDialogRoute } from "@/components/modules/hub/reader";

type Props = { params: Promise<{ id: string }> };

/**
 * A news post opened from inside the app (company-hub-post-dialog, C1): caught here, so it opens in a dialog over the
 * page one was on — News, All news, Home, Saved, the search — and Back or × returns to it at the same scroll. A direct
 * load of the address is `hub/news/[id]/page.tsx`, the dialog over the News list. `(...)` — from the app's root — and
 * not `(.)`: the latter caught a move only from `/hub`, and from any other page the router crashed (walk 2026-11-30).
 */
export default async function InterceptedPostPage({ params }: Props) {
  const { id } = await params;
  return <PostDialogRoute id={id} over="page" />;
}
