/**
 * The English catalogue — the source of every key.
 *
 * One file per area; a new file is registered here and in every translation's `index.ts`. Its shape is the type of
 * every key in the application (`global.d.ts`), so a key that is not here does not compile.
 */
import common from "./common.json";
import companyExport from "./companyExport.json";
import share from "./share.json";
import navigation from "./navigation.json";
import errors from "./errors.json";
import auth from "./auth.json";
import firstRun from "./firstRun.json";
import home from "./home.json";
import search from "./search.json";
import notifications from "./notifications.json";
import timeOff from "./timeOff.json";
import calendar from "./calendar.json";
import attendance from "./attendance.json";
import organization from "./organization.json";
import access from "./access.json";
import lifecycle from "./lifecycle.json";
import automations from "./automations.json";
import automationsList from "./automationsList.json";
import automationsEditor from "./automationsEditor.json";
import automationsSettings from "./automationsSettings.json";
import automationsRuns from "./automationsRuns.json";
import documentTemplates from "./documentTemplates.json";
import reviews from "./reviews.json";
import roles from "./roles.json";
import settings from "./settings.json";
import peopleImport from "./peopleImport.json";
import structure from "./structure.json";
import hub from "./hub.json";
import demo from "./demo.json";
import signing from "./signing.json";
import documentSendings from "./documentSendings.json";
import leave from "./leave.json";
import notes from "./notes.json";
import publicProfile from "./publicProfile.json";
import forms from "./forms.json";
import formsEditor from "./formsEditor.json";
import formsFill from "./formsFill.json";
import formsAnswers from "./formsAnswers.json";
import tasks from "./tasks.json";
import salary from "./salary.json";
import assistant from "./assistant.json";
import reports from "./reports.json";
import reportEditor from "./reportEditor.json";
import joiner from "./joiner.json";
import hints from "./hints.json";
import holidays from "./holidays.json";
import preferences from "./preferences.json";
import profileChanges from "./profileChanges.json";

const en = {
  common,
  companyExport,
  share,
  navigation,
  errors,
  auth,
  firstRun,
  home,
  search,
  notifications,
  timeOff,
  calendar,
  attendance,
  organization,
  access,
  lifecycle,
  automations,
  automationsList,
  automationsEditor,
  automationsSettings,
  automationsRuns,
  documentTemplates,
  reviews,
  roles,
  settings,
  peopleImport,
  structure,
  hub,
  demo,
  signing,
  documentSendings,
  leave,
  notes,
  publicProfile,
  forms,
  formsEditor,
  formsFill,
  formsAnswers,
  tasks,
  salary,
  assistant,
  reports,
  reportEditor,
  joiner,
  holidays,
  preferences,
  hints,
  profileChanges,
};

export default en;
