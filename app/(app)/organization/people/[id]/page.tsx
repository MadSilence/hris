import { redirect } from "next/navigation";

/** The profile always lives on a tab: this lands on the default one. */
export default async function PersonPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  redirect(`/organization/people/${id}/personal`);
}
