import { NewsContainer, PostDialogRoute } from "@/components/modules/hub/reader";

type Props = { params: Promise<{ id: string }> };

/**
 * `/hub/news/{id}` loaded directly — a link from an email or a notification, a new tab, a reload: the post's dialog over
 * the News list (company-hub-post-dialog). The separate post page is gone; a move inside the app is caught by the
 * `@modal` slot instead and opens the same dialog over the page one was on.
 */
export default async function HubPostPage({ params }: Props) {
  const { id } = await params;
  return (
    <>
      <NewsContainer />
      <PostDialogRoute id={id} over="news" />
    </>
  );
}
