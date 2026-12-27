/**
 * The kinds of held answer the web app may send are the backend's own: one missing there is refused on its first press,
 * one missing here has no words for its failure. Read from the backend's enum, so it is skipped, by name, where the
 * backend is not checked out beside this repository.
 */
import fs from "fs";
import path from "path";

import { HELD_ACTION_KINDS } from "@/api/modules/heldActions/dto/HeldActionDTO";

const ENUM = path.resolve(__dirname, "../../hris-api/src/main/java/com/example/entities/undo/HeldActionKind.java");

(fs.existsSync(ENUM) ? it : it.skip)("the web's kinds are the backend's (needs hris-api beside hris)", () => {
  const body = fs.readFileSync(ENUM, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").split("enum HeldActionKind {")[1];
  const theirs = body.match(/\b[A-Z][A-Z0-9_]+\b/g);
  expect([...HELD_ACTION_KINDS].sort()).toEqual([...(theirs ?? [])].sort());
});
