"use client";

import { useParams } from "next/navigation";
import { NotesTab } from "@/components/modules/notes";
import { ProfileCapabilityGate } from "@/components/modules/organization/modules/profile/components/ProfileCapabilityGate";

/**
 * The profile's Notes tab (hris/design/screens/profile-notes). Shown to whoever may read the notes about this person,
 * and to the person once a note is shown to them — both are the server's answer in the profile's capabilities.
 */
export default function NotesTabPage() {
  const params = useParams();
  const userId = params.id as string;

  return (
    <ProfileCapabilityGate userId={userId} resource="PEOPLE.NOTES">
      {/* The tab scrolls here rather than on the page, which the profile shell clips. */}
      <div className="h-full w-full overflow-y-auto">
        <NotesTab userId={userId} />
      </div>
    </ProfileCapabilityGate>
  );
}
