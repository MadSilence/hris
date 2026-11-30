import { PageGate } from "@/components/auth/PageGate";
import {
  DocumentCategoriesContainer,
} from "@/components/modules/settings/modules/documentCategories/components/DocumentCategoriesContainer";

/** X9 (X07): the breadcrumb, the title with Add category on its row, the list — no description, no search. */
const DocumentCategoriesSettingsPage = () => (
  <PageGate
    resource="PEOPLE.DOCUMENT_CATEGORIES"
    action="MANAGE">
    <div className="px-8">
      <DocumentCategoriesContainer/>
    </div>
  </PageGate>
);

export default DocumentCategoriesSettingsPage;
