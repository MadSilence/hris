"use client";

import { Suspense } from "react";
import { PageGate } from "@/components/auth/PageGate";
import { FormEditorContainer } from "@/components/modules/forms/editor";

/** A new form: created on its first real change. `?category=` picks its category, `?back=` where Back goes. */
export default function NewFormPage() {
  return (
    <PageGate resource="FORMS.FORM" action="VIEW">
      <Suspense fallback={null}>
        <FormEditorContainer formId={null} />
      </Suspense>
    </PageGate>
  );
}
