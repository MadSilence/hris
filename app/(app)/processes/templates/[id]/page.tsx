import { PageGate } from "@/components/auth/PageGate";
import { TemplateEditor, TemplateNoAccess } from "@/components/modules/lifecycle/templates/editor";

type Props = { params: Promise<{ id: string }> };

/** Lifecycle › Templates › one template. Onboarding and offboarding share the editor; the template says which. */
export default async function TemplateEditorPage({ params }: Props) {
  const { id } = await params;
  return (
    <PageGate resource="PEOPLE.LIFECYCLE_TEMPLATES" action="VIEW" fallback={<TemplateNoAccess />}>
      <TemplateEditor templateId={id} />
    </PageGate>
  );
}
