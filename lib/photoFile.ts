/** What a profile photo may be; the server checks the same. */
export const PHOTO_TYPES = "image/png,image/jpeg,image/webp";
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

/** The longest side a shrunk photo keeps: far more than any place in the product shows. */
const SHRUNK_SIDE = 2048;

export const isPhotoTooBig = (file: File): boolean => file.size > MAX_PHOTO_BYTES;

/**
 * A photo over the limit made smaller in this browser, for a phone whose camera writes bigger ones than we take.
 * One that fits, and one this browser cannot read, come back as they were.
 */
export const shrinkPhoto = async (file: File): Promise<File> => {
  if (!isPhotoTooBig(file) || typeof createImageBitmap !== "function") return file;
  try {
    // Turned the way the camera held it: the smaller copy carries no such note of its own.
    const image = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, SHRUNK_SIDE / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
    image.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], `${file.name.replace(/\.[^.]*$/, "") || "photo"}.jpg`, { type: "image/jpeg" });
  } catch {
    return file;
  }
};
