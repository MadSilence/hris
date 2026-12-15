import { PageGate } from "@/components/auth/PageGate";
import { AnswersContainer } from "@/components/modules/forms/answers";

export default async function FormSendingAnswersPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <PageGate resource="FORMS.FORM" action="VIEW">
      <AnswersContainer sendingId={id} />
    </PageGate>
  );
}
