import { MAX_PHOTO_BYTES, shrinkPhoto } from "./photoFile";

const photo = (size: number) => {
  const file = new File(["x"], "IMG_1.heic.png", { type: "image/png" });
  Object.defineProperty(file, "size", { value: size });
  return file;
};

describe("shrinkPhoto", () => {
  const drawn = { width: 0, height: 0 };
  beforeEach(() => {
    window.createImageBitmap = jest.fn().mockResolvedValue({ width: 8000, height: 4000, close: jest.fn() });
    jest.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    jest.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(function (this: HTMLCanvasElement, done) {
      Object.assign(drawn, { width: this.width, height: this.height });
      done(new Blob(["small"], { type: "image/jpeg" }));
    });
  });
  afterEach(() => jest.restoreAllMocks());

  it("leaves one that fits as it is", async () => {
    const file = photo(MAX_PHOTO_BYTES);
    expect(await shrinkPhoto(file)).toBe(file);
  });

  it("makes a bigger one a smaller JPEG of the same shape", async () => {
    const small = await shrinkPhoto(photo(MAX_PHOTO_BYTES + 1));
    expect(small).toMatchObject({ name: "IMG_1.heic.jpg", type: "image/jpeg" });
    expect(drawn).toEqual({ width: 2048, height: 1024 });
  });

  it("gives back one this browser cannot read, for the size to be said", async () => {
    window.createImageBitmap = jest.fn().mockRejectedValue(new Error("no"));
    const file = photo(MAX_PHOTO_BYTES + 1);
    expect(await shrinkPhoto(file)).toBe(file);
  });
});
