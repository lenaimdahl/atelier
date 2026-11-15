import type p5 from "p5";
import { COLORS } from "src/features/40c3/palette";
import { fitLogo, LOGO_ICON } from "src/features/logo-motion/logo";
import type { Sketch } from "src/features/logo-motion/useP5Sketch";

export const drawLedWall: Sketch = (p, container, now) => {
  const spacing = 8;
  const dotSize = 5;
  const bandWidth = 30;
  const loopDuration = 4000;
  const colorCycle = COLORS.length * bandWidth;
  const dots: { x: number; y: number }[] = [];
  let ledColors: p5.Color[] = [];

  p.setup = () => {
    p.createCanvas(container.clientWidth, container.clientHeight);
    ledColors = COLORS.map((color) => p.color(color));

    const { scale, x, y } = fitLogo(LOGO_ICON, p);
    p.translate(x, y);
    p.scale(scale);

    const context = p.drawingContext as CanvasRenderingContext2D;
    const pieces = LOGO_ICON.paths.map((path) => new Path2D(path));
    const density = p.pixelDensity();

    const isInsideLogo = (pointX: number, pointY: number) =>
      pieces.some((piece) => context.isPointInPath(piece, pointX * density, pointY * density));

    const gridPositions = (size: number) =>
      Array.from({ length: Math.floor(size / spacing) }, (_, index) => spacing / 2 + index * spacing);

    const gridPoints = gridPositions(p.width).flatMap((gridX) =>
      gridPositions(p.height).map((gridY) => ({ x: gridX, y: gridY })),
    );

    for (const point of gridPoints) {
      if (isInsideLogo(point.x, point.y)) {
        dots.push(point);
      }
    }
  };

  p.draw = () => {
    p.clear();
    p.noStroke();

    const shift = ((now() % loopDuration) / loopDuration) * colorCycle;

    for (const dot of dots) {
      const band = Math.floor((dot.x + dot.y - shift + colorCycle) / bandWidth);
      p.fill(ledColors[band % ledColors.length]);
      p.circle(dot.x, dot.y, dotSize);
    }
  };

  return { loopDuration, stillTime: 0 };
};
