import { ReactNode } from "react";
import { notFound } from "next/navigation";
import { UserProvider } from "@/components/providers/UserProvider";
import { ProfileShell } from "@/components/modules/organization/modules/profile/components/ProfileShell/ProfileShell";
import { getUserServer } from "@/server/users/users";
import { AccessDenied } from "@/components/auth/AccessDenied";
import { ForbiddenError, NotFoundError, UnauthorizedError } from "@/components/clients/exceptions";
import { RenewSession } from "@/components/auth/RenewSession";

const PERSON_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function UserTabsLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  // A person's id is a UUID: anything else in the address names nobody, and asking for it only answers an error.
  if (!PERSON_ID.test(id)) notFound();

  // Caught here rather than in an error boundary: this throws during the server render, and Next
  // strips the error's class on the way to the client, so `instanceof` would not survive the trip.
  let user;
  try {
    user = await getUserServer(id);
  } catch (e) {
    if (e instanceof ForbiddenError) return <AccessDenied/>;
    if (e instanceof NotFoundError) notFound();
    // An expired or invalidated token is not an ended session: a server component cannot renew it, so the browser
    // does, and goes to the login only if the renewal is refused.
    if (e instanceof UnauthorizedError) return <RenewSession/>;
    throw e;
  }

  return (
    <UserProvider userId={id} initialUser={user}>
      <ProfileShell userId={id} user={user}>
        {children}
      </ProfileShell>
    </UserProvider>
  );
}
