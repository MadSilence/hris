import { ProcessDetailContainer } from "@/components/modules/lifecycle/processes/ProcessDetailContainer";

type Props = { params: Promise<{ id: string }> };

// No page gate: a process's manager opens it without any role granting processes, so only the server can say who may.
export default async function ProcessPage({ params }: Props) {
  const { id } = await params;
  return (
    <div className="w-full max-w-6xl">
      <ProcessDetailContainer processId={id} />
    </div>
  );
}
