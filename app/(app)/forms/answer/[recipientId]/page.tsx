import { FormAnswerPage } from "@/components/modules/forms/fill";

type Props = { params: Promise<{ recipientId: string }> };

/** No page gate: anyone answers a form sent to them, and the server refuses everybody else. */
export default async function AnswerFormPage({ params }: Props) {
  const { recipientId } = await params;
  return <FormAnswerPage recipientId={recipientId} />;
}
