import { wordsOn } from "./pageBoxes";

it("counts the links and tabs beside what the hint points at as taken, and not the thing itself", () => {
  Range.prototype.getClientRects = () => [] as unknown as DOMRectList;
  document.body.innerHTML = "<nav><a id='target' href='/compare'>Compare</a><a href='/people'>People</a><button aria-label='Toggle'></button></nav>";
  jest.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    return this.id === "target" ? new DOMRect(100, 100, 80, 36) : new DOMRect(190, 100, 90, 36);
  });
  expect(wordsOn(document.body, document.getElementById("target")!)).toEqual([{ left: 190, top: 100, width: 90, height: 36 }]);
  jest.restoreAllMocks();
});
