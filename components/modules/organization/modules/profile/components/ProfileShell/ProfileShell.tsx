import { ReactNode } from "react";
import { User } from "@/models/user/User";
import { UserDataHeader } from "@/components/modules/organization/modules/profile/components/UserDataHeader";
import { ProfileTabsNav } from "@/components/modules/organization/modules/profile/components/ProfileTabsNav/ProfileTabsNav";
import { ProfileEditGuardProvider } from "@/components/modules/organization/modules/profile/context/ProfileEditGuard";
import { ProfileNoteLinkGate } from "@/components/modules/notes";
import { ErasedNotice } from "./ErasedNotice";
import { ProfileBackLink } from "./ProfileBackLink";

type Props = {
  userId: string;
  user: User;
  children: ReactNode;
};

export function ProfileShell({ userId, user, children }: Props) {
  return (
    // A link to a note the reader may not see is the private page in place of the whole profile.
    <ProfileNoteLinkGate userId={userId} capabilities={user.capabilities}>
    {/* The guard wraps tabs *and* content so a tab click can ask about an unsaved draft below it. */}
    <ProfileEditGuardProvider>
      {/* The profile scrolls with the page, as one: no tab scrolls in a box of its own, and a part that has to stay in
          view sticks by itself. A tab that is one working view fitting the window marks itself `data-fills-window`,
          and on a page wide enough for it the shell takes the window's height. */}
      <div className="flex min-h-(--page-fill-height) w-full min-w-0 flex-col @min-[700px]/page:has-[[data-fills-window]]:h-(--page-fill-height)">
        <div className="flex flex-none flex-col">
          <ProfileBackLink userId={userId}/>
          <header>
            <UserDataHeader userId={userId} user={user}/>
          </header>

          {/* One gap under the tab row for every tab; no tab adds its own on top. */}
          <nav className="pb-10">
            <ProfileTabsNav userId={userId} capabilities={user.capabilities} managerId={user.manager?.id ?? null}/>
          </nav>
        </div>

        {user.erasedAt ? <ErasedNotice erasedAt={user.erasedAt}/> : null}

        <main className="flex min-h-0 flex-1 flex-col">{children}</main>
      </div>
    </ProfileEditGuardProvider>
    </ProfileNoteLinkGate>
  );
}
