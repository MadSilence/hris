import { getTranslations } from "next-intl/server";
import SettingsPageHeader from "@/components/layout/SettingsPageHeader/SettingsPageHeader";
import PageDescription from "@/components/ui/PageDescription/PageDescription";
import { PageGate } from "@/components/auth/PageGate";
import {
  CompanyAttendanceSwitch,
  CompanyWorkdayNorm,
  NotLoggingPeople,
  WorkScheduleSettingsContainer,
} from "@/components/modules/attendance/schedule";

export async function generateMetadata() {
  const t = await getTranslations("navigation.settingsMenu.items");
  return { title: t("attendance") };
}

/**
 * Attendance settings: whether the company counts hours at all, how long a working day is, the personal schedules that
 * override it, and the people whose hours are not counted.
 */
const AttendanceSettingsPage = async () => {
  const t = await getTranslations("timeOff");
  const tMenu = await getTranslations("navigation.settingsMenu.items");
  return (
  <PageGate resource="SETTINGS.GENERAL" action="VIEW">
    <div className="space-y-6">
      <div className="space-y-4">
        <SettingsPageHeader title={tMenu("attendance")} backHref="/settings"/>

        <PageDescription className="text-body text-tertiary/90">
          {t("settingsPages.attendance.description")}
        </PageDescription>
      </div>

      <div className="space-y-10">
        <CompanyAttendanceSwitch/>
        <CompanyWorkdayNorm/>
        <WorkScheduleSettingsContainer/>
        <NotLoggingPeople/>
      </div>
    </div>
  </PageGate>
  );
};

export default AttendanceSettingsPage;
