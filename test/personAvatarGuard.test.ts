import fs from "fs";
import path from "path";

/*
 * A person's face is `PersonAvatar`: it decides once about a missing photo, the initials, their tint and the empty
 * alternative text. A file that puts the kit's parts together itself draws something else, and says what here.
 */

const ROOT = path.resolve(__dirname, "..");

const ALLOWED: Record<string, string> = {
  "components/ui/PersonAvatar.tsx": "the shared face",
  "components/ui/NamedFace/NamedFace.tsx": "a ringed face with the name on hover, in sizes of its own",
  "components/ui/StatusHero/StatusHero.tsx": "a hero's large face",
  "components/layout/Sidebar/Sidebar.tsx": "the reader's own, named because it stands alone",
  "components/modules/assistant/chat/MessageViews.tsx": "initials of a fixed size",
  "components/modules/home/components/HomeHeader.tsx": "a size of its own on the band",
  "components/modules/home/components/MyProcessBlock.tsx": "initials of a fixed size",
  "components/modules/home/components/WelcomeBack.tsx": "a large face with its own initials",
  "components/modules/home/widgets/WhosOutWidget.tsx": "tinted by the kind of leave",
  "components/modules/hub/shared/hubVisuals.tsx": "a person who may have left, in sizes of its own",
  "components/modules/organization/modules/profile/components/UserDataHeader/HeaderMarks.tsx": "the profile's own photo",
  "components/modules/organization/modules/profile/components/UserDataHeader/UserDataHeader.tsx": "the manager on the profile's header",
  "components/modules/organization/modules/profile/components/UserDataHeader/modals/UpdateUserAvatarModal/UpdateUserAvatarModal.tsx": "the photo being picked",
  "components/modules/organization/orgChart/components/CardParts/CardParts.tsx": "sized by the chart's cards",
  "components/modules/signing/components/SigningPanel.tsx": "a guest has no tint",
  "components/modules/timeOff/LeaveRequestDialog/LeaveRequestDialog.tsx": "sized by its caller",
};

const drawing = (dir: string): string[] =>
  fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
    const file = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return drawing(file);
    if (!file.endsWith(".tsx") || file.includes(".test.") || file.startsWith("components/desact/")) return [];
    return fs.readFileSync(path.join(ROOT, file), "utf8").includes("<AvatarImage") ? [file] : [];
  });

it("draws a person's face by the shared avatar", () => {
  expect(["app", "components"].flatMap(drawing).sort()).toEqual(Object.keys(ALLOWED).sort());
});
