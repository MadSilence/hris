import type { FormQuestion } from "@/models/forms";
import { fromWire, isNumberText, problemsOf, summaryOf, toWire } from "./answers";

const q = (over: Partial<FormQuestion> & Pick<FormQuestion, "id" | "type">): FormQuestion => ({ label: over.id, required: false, ...over });

const parking = q({ id: "parking", type: "YES_NO", required: true });
const plate = q({ id: "plate", type: "SHORT_TEXT", required: true, condition: { questionId: "parking", answer: "YES" } });
const monitors = q({ id: "monitors", type: "NUMBER" });
const mood = q({ id: "mood", type: "SCALE" });
const photo = q({ id: "photo", type: "FILE" });
const size = q({ id: "size", type: "PROFILE_FIELD", field: { attributeId: "a1", name: "Size", shape: "NUMBER" } });
const questions = [parking, plate, monitors, mood, photo, size];

describe("answers on the wire", () => {
  it("reads a number back as the text its field edits, and a scale as a number", () => {
    expect(fromWire(questions, { monitors: 2, mood: "4", size: 3, gone: "x" })).toEqual({ monitors: "2", mood: 4, size: "3" });
  });

  it("sends a submission without blank answers or the answers of hidden questions", () => {
    const answers = { parking: false, plate: "ABC 123", monitors: " 2.5 ", mood: 4, size: "", photo: { fileId: "f1", name: "a.png", size: 10 } };
    expect(toWire(questions, answers, { onlyVisible: true })).toEqual({
      parking: false,
      monitors: "2.5",
      mood: 4,
      photo: { fileId: "f1", name: "a.png", size: 10 },
    });
  });

  it("keeps a hidden question's answer in a draft, so flipping the condition back finds it", () => {
    expect(toWire(questions, { parking: false, plate: "ABC 123" }, { onlyVisible: false })).toEqual({ parking: false, plate: "ABC 123" });
  });

  it("knows a number only in its stored form", () => {
    expect(isNumberText("12")).toBe(true);
    expect(isNumberText("-1.5")).toBe(true);
    expect(isNumberText("two")).toBe(false);
    expect(isNumberText("1,5")).toBe(false);
  });
});

describe("what stops Submit", () => {
  it("names a required question only while it is shown", () => {
    expect([...problemsOf(questions, {}).keys()]).toEqual(["parking"]);
    expect([...problemsOf(questions, { parking: true }).entries()]).toEqual([["plate", { kind: "REQUIRED" }]]);
  });

  it("refuses text in a number question, a profile field of number shape too", () => {
    const problems = problemsOf(questions, { parking: false, monitors: "two", size: "x" });
    expect(problems.get("monitors")).toEqual({ kind: "NOT_A_NUMBER" });
    expect(problems.get("size")).toEqual({ kind: "NOT_A_NUMBER" });
  });

  it("carries a file's own refusal", () => {
    const problems = problemsOf(questions, { parking: false }, { photo: "Too big" });
    expect(problems.get("photo")).toEqual({ kind: "FILE", message: "Too big" });
  });

  it("says 'still needs an answer' only when every problem is a missing answer", () => {
    expect(summaryOf(problemsOf(questions, {}))).toEqual({ key: "missing", count: 1 });
    expect(summaryOf(problemsOf(questions, { monitors: "two" }))).toEqual({ key: "lookAgain", count: 2 });
    expect(summaryOf(problemsOf(questions, { parking: false }))).toBeNull();
  });
});

describe("a required file question", () => {
  it("holds Submit until a file is given", () => {
    const cv = q({ id: "cv", type: "FILE", required: true });
    expect(problemsOf([cv], {}).get("cv")).toEqual({ kind: "REQUIRED" });
    expect(problemsOf([cv], { cv: { fileId: "f1", name: "cv.pdf", size: 10 } }).size).toBe(0);
  });
});
