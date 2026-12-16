import { notFound, redirect } from "next/navigation";

type Props = { params: Promise<{ process: string }> };

/** The old Settings › Onboarding / Offboarding tabs: templates live on the Lifecycle page now. */
export default async function OldTemplatesPage({ params }: Props) {
  const { process } = await params;
  if (process !== "onboarding" && process !== "offboarding") notFound();
  redirect("/processes?tab=templates");
}
