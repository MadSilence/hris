import { NewsContainer, PostDialogRoute } from "@/components/modules/hub/reader";

type Props = { params: Promise<{ id: string }> };

/**
 * `/hub/news/{id}` loaded directly (an email link, a new tab, a reload): the post's dialog over the News list. A move
 * inside the app is caught by the `@modal` slot instead.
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
