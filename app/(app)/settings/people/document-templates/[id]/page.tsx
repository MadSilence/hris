import { PageGate } from "@/components/auth/PageGate";
import { DocumentTemplateEditor } from "@/components/modules/settings/modules/documentTemplates";

export default async function DocumentTemplatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <PageGate resource="PEOPLE.DOCUMENT_TEMPLATES" action="MANAGE">
      <DocumentTemplateEditor id={id} />
    </PageGate>
  );
}
