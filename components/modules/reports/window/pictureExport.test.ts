import { chartSvgMarkup, downloadChartPicture, pictureFileName, PICTURE_SCALE } from "./pictureExport";

describe("Picture", () => {
  it("names the file after the report and the day, without characters a disk refuses", () => {
    expect(pictureFileName("Hires / leavers: Q4", "2026-12-10")).toBe("Hires leavers Q4 2026-12-10.png");
    expect(pictureFileName("  ", "2026-12-10")).toBe("report 2026-12-10.png");
  });

  it("wraps the drawn chart in an SVG of its size, its styles written onto it", () => {
    const node = document.createElement("div");
    node.innerHTML = '<span class="bar">64</span>';
    document.body.appendChild(node);
    const markup = chartSvgMarkup(node, 800, 300);
    expect(markup).toContain('width="800"');
    expect(markup).toContain('height="300"');
    expect(markup).toContain("<foreignObject");
    expect(markup).toContain('xmlns="http://www.w3.org/1999/xhtml"');
    expect(markup).toContain(">64</span>");
    expect(markup).toMatch(/<span[^>]*style="/);
    node.remove();
  });

  it("paints the name, the period and the chart on a canvas at twice the size and saves a PNG", async () => {
    const node = document.createElement("div");
    Object.defineProperty(node, "scrollWidth", { value: 600 });
    Object.defineProperty(node, "scrollHeight", { value: 200 });
    document.body.appendChild(node);

    const texts: string[] = [];
    const drawn: unknown[] = [];
    const context = {
      scale: jest.fn(),
      fillRect: jest.fn(),
      fillText: (text: string) => texts.push(text),
      drawImage: (image: unknown) => drawn.push(image),
      fillStyle: "",
      font: "",
      textBaseline: "",
    };
    const sizes: { width: number; height: number }[] = [];
    const getContext = jest.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(function (this: HTMLCanvasElement) {
      sizes.push({ width: this.width, height: this.height });
      return context as unknown as CanvasRenderingContext2D;
    } as unknown as HTMLCanvasElement["getContext"]);
    const toBlob = jest
      .spyOn(HTMLCanvasElement.prototype, "toBlob")
      .mockImplementation((callback: BlobCallback) => callback(new Blob(["png"], { type: "image/png" })));

    const image = {} as HTMLImageElement;
    const loadImage = jest.fn().mockResolvedValue(image);
    const save = jest.fn();
    await downloadChartPicture(
      { node, title: "Headcount by department", line: "A third of us are engineers · today", fileName: "a.png" },
      { loadImage, save },
    );

    expect(loadImage.mock.calls[0][0]).toMatch(/^data:image\/svg\+xml;charset=utf-8,/);
    expect(texts).toEqual(["Headcount by department", "A third of us are engineers · today"]);
    expect(drawn).toEqual([image]);
    expect(context.scale).toHaveBeenCalledWith(PICTURE_SCALE, PICTURE_SCALE);
    expect(sizes[0].width).toBe((600 + 80) * PICTURE_SCALE);
    expect(save).toHaveBeenCalledWith(expect.any(Blob), "a.png");

    getContext.mockRestore();
    toBlob.mockRestore();
    node.remove();
  });

  it("fails, saving nothing, when the browser refuses to draw the chart", async () => {
    const node = document.createElement("div");
    const save = jest.fn();
    await expect(
      downloadChartPicture(
        { node, title: "T", line: "L", fileName: "a.png" },
        { loadImage: () => Promise.reject(new Error("tainted")), save },
      ),
    ).rejects.toThrow("tainted");
    expect(save).not.toHaveBeenCalled();
  });
});
