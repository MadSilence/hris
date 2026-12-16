import { render } from "@testing-library/react";
import { JoinerHandbookReader } from "./JoinerHandbookReader";
import type { JoinerLinkSource } from "./joinerSource";
import type { JoinerTask } from "@/models/lifecycle";
import { partialMock } from "@/test/types";

describe("JoinerHandbookReader", () => {
  it("closes cleanly where the browser's scrollTo returns a promise", () => {
    const scrollTo = jest.spyOn(window, "scrollTo").mockImplementation(
      (() => Promise.resolve()) as unknown as typeof window.scrollTo,
    );
    const source: JoinerLinkSource = {
      handbookPage: jest.fn(),
      handbookImage: jest.fn(),
      file: jest.fn(),
    };
    const { unmount } = render(
      <JoinerHandbookReader
        task={partialMock<JoinerTask>({ id: "t1", title: "Read the code of conduct", status: "OPEN" })}
        page={{ id: "p1", title: "Code of conduct", icon: null, color: null, body: JSON.stringify({ type: "doc", content: [] }), readMinutes: 1, publishedAt: null }}
        companyName="Acme"
        source={source}
        onBack={jest.fn()}
        onAgree={null}
      />,
    );
    expect(scrollTo).toHaveBeenCalled();
    expect(() => unmount()).not.toThrow();
    scrollTo.mockRestore();
  });
});
