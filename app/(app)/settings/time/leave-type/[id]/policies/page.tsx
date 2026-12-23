import { redirect } from "next/navigation";

/** A category's policies are a tab of Settings › Time off. */
export default async function LeaveTypePoliciesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  redirect(`/settings/time/leave-type?category=${id}`);
}
