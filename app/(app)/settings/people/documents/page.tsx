import { PageGate } from "@/components/auth/PageGate";
import {
  DocumentCategoriesContainer,
} from "@/components/modules/settings/modules/documentCategories/components/DocumentCategoriesContainer";

const DocumentCategoriesSettingsPage = () => (
  <PageGate
    resource="PEOPLE.DOCUMENT_CATEGORIES"
    action="MANAGE">
    <div>
      <DocumentCategoriesContainer/>
    </div>
  </PageGate>
);

export default DocumentCategoriesSettingsPage;
