import { notFound, redirect } from "next/navigation";

type Props = { params: Promise<{ process: string; templateId: string }> };

/** An old link to a template in Settings opens it in the editor under Lifecycle. */
export default async function OldTemplatePage({ params }: Props) {
  const { process, templateId } = await params;
  if (process !== "onboarding" && process !== "offboarding") notFound();
  redirect(`/processes/templates/${encodeURIComponent(templateId)}`);
}
