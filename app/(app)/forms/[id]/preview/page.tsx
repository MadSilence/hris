import { PageGate } from "@/components/auth/PageGate";
import { FormPreviewPage } from "@/components/modules/forms/fill";

type Props = { params: Promise<{ id: string }> };

export default async function PreviewFormPage({ params }: Props) {
  const { id } = await params;
  return (
    <PageGate resource="FORMS.FORM" action="VIEW">
      <FormPreviewPage formId={id} />
    </PageGate>
  );
}
