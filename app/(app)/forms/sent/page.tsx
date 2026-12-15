import { PageGate } from "@/components/auth/PageGate";
import { SentContainer } from "@/components/modules/forms/sent/SentContainer";

export default function FormsSentPage() {
  return (
    <PageGate resource="FORMS.FORM" action="VIEW">
      <SentContainer />
    </PageGate>
  );
}
