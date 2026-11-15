import iconSvg from "src/assets/40c3-creator/Logos/Logo.svg?raw";
import textSvg from "src/assets/40c3-creator/Logos/LogoText.svg?raw";

type Size = { width: number; height: number };

export function parseLogo(svg: string) {
  const viewBox = svg.match(/viewBox="([^"]+)"/)?.[1];
  if (!viewBox) {
    throw new Error("Logo SVG has no viewBox");
  }
  const [, , width, height] = viewBox.split(" ").map(Number);
  const paths = Array.from(svg.matchAll(/\sd="([^"]+)"/g), (match) => match[1]);
  return { width, height, paths };
}

export const LOGO_ICON = parseLogo(iconSvg);
export const LOGO_TEXT = parseLogo(textSvg);

export function fitLogo(logo: Size, box: Size) {
  const scale = Math.min(box.width / logo.width, box.height / logo.height) * 0.8;
  return {
    scale,
    x: (box.width - logo.width * scale) / 2,
    y: (box.height - logo.height * scale) / 2,
  };
}

export function smooth(value: number) {
  const clamped = Math.min(Math.max(value, 0), 1);
  return clamped * clamped * (3 - 2 * clamped);
}

export function logoGridPoints(box: Size, spacingX: number, spacingY: number) {
  const { scale, x, y } = fitLogo(LOGO_ICON, box);
  const context = document.createElement("canvas").getContext("2d")!;
  const pieces = LOGO_ICON.paths.map((path) => new Path2D(path));
  const gridPositions = (size: number, step: number) =>
    Array.from({ length: Math.floor(size / step) }, (_, index) => step / 2 + index * step);

  return gridPositions(box.width, spacingX)
    .flatMap((gridX) => gridPositions(box.height, spacingY).map((gridY) => ({ x: gridX, y: gridY })))
    .filter((point) => pieces.some((piece) => context.isPointInPath(piece, (point.x - x) / scale, (point.y - y) / scale)));
}

export const LETTER_COUNT = 14;
export const CIRCLE_PATH_INDEX = 14;
