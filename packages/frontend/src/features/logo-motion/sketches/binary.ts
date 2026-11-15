import { COLORS } from "src/features/40c3/palette";
import { fitLogo, LOGO_ICON } from "src/features/logo-motion/logo";
import type { Sketch } from "src/features/logo-motion/useP5Sketch";

export const drawBinary: Sketch = (p, container, now) => {
  const spacing = { x: 6, y: 10 };
  const fontSize = 10;
  const bandWidth = 60;
  const loopDuration = 4000;
  const flipIntervals = [500, 1000, 2000];
  const brightLevels = 8;
  const green = [1, 3, 5].map((index) => parseInt(COLORS[0].slice(index, index + 2), 16));
  const brightGreen = [220, 255, 190];
  const digits: { x: number; y: number; start: number; phase: number; flipInterval: number }[] = [];

  const digitColors = Array.from({ length: brightLevels + 1 }, (_, level) => {
    const brightness = level / brightLevels;
    const [red, greenValue, blue] = green.map((value, index) =>
      Math.round(value + (brightGreen[index] - value) * brightness),
    );
    return `rgba(${red}, ${greenValue}, ${blue}, ${0.85 + 0.15 * brightness})`;
  });

  p.setup = () => {
    p.createCanvas(container.clientWidth, container.clientHeight);

    const { scale, x, y } = fitLogo(LOGO_ICON, p);
    p.translate(x, y);
    p.scale(scale);

    const context = p.drawingContext as CanvasRenderingContext2D;
    const pieces = LOGO_ICON.paths.map((path) => new Path2D(path));
    const density = p.pixelDensity();

    const isInsideLogo = (pointX: number, pointY: number) =>
      pieces.some((piece) => context.isPointInPath(piece, pointX * density, pointY * density));

    const gridPositions = (size: number, step: number) =>
      Array.from({ length: Math.floor(size / step) }, (_, index) => step / 2 + index * step);

    const gridPoints = gridPositions(p.width, spacing.x).flatMap((gridX) =>
      gridPositions(p.height, spacing.y).map((gridY) => ({ x: gridX, y: gridY })),
    );

    for (const point of gridPoints) {
      if (isInsideLogo(point.x, point.y)) {
        const flipInterval: number = p.random(flipIntervals);
        digits.push({
          ...point,
          start: p.random() < 0.5 ? 0 : 1,
          phase: p.random(flipInterval),
          flipInterval,
        });
      }
    }
  };

  p.draw = () => {
    p.clear();
    const context = p.drawingContext as CanvasRenderingContext2D;
    context.font = `bold ${fontSize}px Hack, monospace`;
    context.textAlign = "center";
    context.textBaseline = "middle";

    const time = now() % loopDuration;
    const wave = (time / loopDuration) * (p.width + p.height + 2 * bandWidth) - bandWidth;

    for (const digit of digits) {
      const brightness = Math.max(0, 1 - Math.abs(digit.x + digit.y - wave) / bandWidth);
      const value = (digit.start + Math.floor((time + digit.phase) / digit.flipInterval)) % 2;
      context.fillStyle = digitColors[Math.round(brightness * brightLevels)];
      context.fillText(String(value), digit.x, digit.y);
    }
  };

  return { loopDuration, stillTime: 0 };
};
