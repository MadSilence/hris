/**
 * Picture: a PNG of the drawn chart with the report's name and period, made in the browser. The chart's own markup is
 * copied with every computed style written onto it, wrapped in an SVG `foreignObject`, and painted on a canvas at
 * twice the size; the name and the period are written on the canvas itself so they keep the page's fonts.
 */

const SVG_NS = "http://www.w3.org/2000/svg";
const XHTML_NS = "http://www.w3.org/1999/xhtml";

export const PICTURE_SCALE = 2;
export const PICTURE_PADDING = 40;
/** The name and the period above the chart. */
export const PICTURE_HEADER = 72;

/** A file name a disk accepts: the report's name and the day, the characters a file system refuses taken out. */
export const pictureFileName = (title: string, day: string): string => {
  const safe = title.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ").replace(/\s+/g, " ").trim();
  return `${safe || "report"} ${day}.png`;
};

const copyStyles = (from: Element, to: Element) => {
  const style = window.getComputedStyle(from);
  const parts: string[] = [];
  for (let i = 0; i < style.length; i += 1) {
    const name = style.item(i);
    parts.push(`${name}:${style.getPropertyValue(name)}`);
  }
  to.setAttribute("style", parts.join(";"));
  const sourceChildren = from.children;
  const targetChildren = to.children;
  for (let i = 0; i < sourceChildren.length; i += 1) {
    if (targetChildren[i]) copyStyles(sourceChildren[i], targetChildren[i]);
  }
};

/** The chart as a standalone SVG document of its own size, every style inlined — nothing outside it is read. */
export const chartSvgMarkup = (node: HTMLElement, width: number, height: number): string => {
  const copy = node.cloneNode(true) as HTMLElement;
  copyStyles(node, copy);
  copy.setAttribute("xmlns", XHTML_NS);
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("xmlns", SVG_NS);
  svg.setAttribute("width", String(width));
  svg.setAttribute("height", String(height));
  const object = document.createElementNS(SVG_NS, "foreignObject");
  object.setAttribute("x", "0");
  object.setAttribute("y", "0");
  object.setAttribute("width", "100%");
  object.setAttribute("height", "100%");
  object.appendChild(copy);
  svg.appendChild(object);
  return new XMLSerializer().serializeToString(svg);
};

const loadImageDefault = (src: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("The chart could not be drawn as a picture."));
    image.src = src;
  });

const saveBlob = (blob: Blob, fileName: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
};

export type PictureInput = {
  node: HTMLElement;
  title: string;
  line: string;
  fileName: string;
};

/** Seams a test replaces: the browser's image decoding and the file save. */
export type PictureDeps = {
  loadImage?: (src: string) => Promise<HTMLImageElement>;
  save?: (blob: Blob, fileName: string) => void;
};

const cssVar = (name: string, fallback: string) =>
  window.getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;

/** Draws the picture and hands it to the browser as a download. Rejects when the browser refuses to paint it. */
export const downloadChartPicture = async (input: PictureInput, deps: PictureDeps = {}): Promise<void> => {
  const { node, title, line, fileName } = input;
  const width = Math.max(1, Math.ceil(node.scrollWidth || node.getBoundingClientRect().width));
  const height = Math.max(1, Math.ceil(node.scrollHeight || node.getBoundingClientRect().height));
  const markup = chartSvgMarkup(node, width, height);
  const image = await (deps.loadImage ?? loadImageDefault)(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`);

  const canvas = document.createElement("canvas");
  canvas.width = (width + PICTURE_PADDING * 2) * PICTURE_SCALE;
  canvas.height = (height + PICTURE_HEADER + PICTURE_PADDING * 2) * PICTURE_SCALE;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("The browser has no canvas to draw the picture on.");
  context.scale(PICTURE_SCALE, PICTURE_SCALE);
  context.fillStyle = cssVar("--surface-card", "rgb(255, 255, 255)");
  context.fillRect(0, 0, width + PICTURE_PADDING * 2, height + PICTURE_HEADER + PICTURE_PADDING * 2);
  const font = window.getComputedStyle(node).fontFamily || "sans-serif";
  context.fillStyle = cssVar("--text-primary", "rgb(11, 11, 12)");
  context.font = `600 22px ${font}`;
  context.textBaseline = "top";
  context.fillText(title, PICTURE_PADDING, PICTURE_PADDING);
  context.fillStyle = cssVar("--text-secondary", "rgb(69, 69, 74)");
  context.font = `400 14px ${font}`;
  context.fillText(line, PICTURE_PADDING, PICTURE_PADDING + 34);
  context.drawImage(image, PICTURE_PADDING, PICTURE_PADDING + PICTURE_HEADER, width, height);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("The browser did not make the picture.");
  (deps.save ?? saveBlob)(blob, fileName);
};
