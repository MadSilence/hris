import { PageGate } from "@/components/auth/PageGate";
import { FormsPageContainer } from "@/components/modules/forms/page/FormsPageContainer";

export default function FormsPage() {
  return (
    <PageGate resource="FORMS.FORM" action="VIEW">
      <FormsPageContainer />
    </PageGate>
  );
}
