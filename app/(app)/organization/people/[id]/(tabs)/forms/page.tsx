import { PersonFormsTab } from "@/components/modules/forms/profile";

/** The forms the person was sent, and their answers. */
export default async function FormsTabPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PersonFormsTab userId={id}/>;
}
