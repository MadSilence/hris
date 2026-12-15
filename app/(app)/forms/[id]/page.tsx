"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { PageGate } from "@/components/auth/PageGate";
import { FormEditorContainer } from "@/components/modules/forms/editor";

function FormEditor() {
  const { id } = useParams<{ id: string }>();
  return <FormEditorContainer key={id} formId={id} />;
}

/** One form in the editor; `?back=` says where Back goes. */
export default function FormEditorPage() {
  return (
    <PageGate resource="FORMS.FORM" action="VIEW">
      <Suspense fallback={null}>
        <FormEditor />
      </Suspense>
    </PageGate>
  );
}
