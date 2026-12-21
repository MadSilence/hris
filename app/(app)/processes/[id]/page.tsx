import { ProcessDetailContainer } from "@/components/modules/lifecycle/processes/ProcessDetailContainer";

type Props = { params: Promise<{ id: string }> };

// No page gate: a process's manager opens it without any role granting processes, so only the server can say who may.
export default async function ProcessPage({ params }: Props) {
  const { id } = await params;
  return (
    // The board takes the whole width; the right margin is wider than the shell's so the last column never meets the
    // AI panel's edge tab.
    <div className="w-full xl:pr-4">
      <ProcessDetailContainer processId={id} />
    </div>
  );
}
