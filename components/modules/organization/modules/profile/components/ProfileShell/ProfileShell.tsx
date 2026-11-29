import { ReactNode } from "react";
import { User } from "@/models/user/User";
import { UserDataHeader } from "@/components/modules/organization/modules/profile/components/UserDataHeader";
import { ProfileTabsNav } from "@/components/modules/organization/modules/profile/components/ProfileTabsNav/ProfileTabsNav";
import { ProfileEditGuardProvider } from "@/components/modules/organization/modules/profile/context/ProfileEditGuard";
import { ProfileNoteLinkGate } from "@/components/modules/notes";

type Props = {
  userId: string;
  user: User;
  children: ReactNode;
};

export function ProfileShell({ userId, user, children }: Props) {
  return (
    // A link to a note the reader may not see is the private page in place of the whole profile (Notes, N21).
    <ProfileNoteLinkGate userId={userId} capabilities={user.capabilities}>
    {/* The guard wraps tabs *and* content so a tab click can ask about an unsaved draft below it. */}
    <ProfileEditGuardProvider>
      <div className="flex h-[calc(100cqh-6rem)] min-h-0 w-full min-w-0 flex-col">
        <div className="flex-none">
          <header>
            <UserDataHeader userId={userId} user={user}/>
          </header>

          <nav className="pb-8">
            <ProfileTabsNav userId={userId} capabilities={user.capabilities} managerId={user.manager?.id ?? null}/>
          </nav>
        </div>

        <main className="min-h-0 flex-1 overflow-hidden">{children}</main>
      </div>
    </ProfileEditGuardProvider>
    </ProfileNoteLinkGate>
  );
}
