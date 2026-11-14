import type p5 from "p5";
import { COLORS } from "src/features/40c3/palette";
import { fitLogo, LOGO_ICON, type Sketch } from "src/features/logo-motion/logo";

export const drawLed: Sketch = (p, container) => {
  const spacing = 8;
  const dotSize = 5;
  const bandWidth = 30;
  const loopDuration = 4000;
  const colorCycle = COLORS.length * bandWidth;
  const dots: { x: number; y: number }[] = [];
  let ledColors: p5.Color[] = [];

  p.setup = () => {
    p.createCanvas(container.clientWidth, container.clientHeight);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      p.noLoop();
    }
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

    const shift = ((p.millis() % loopDuration) / loopDuration) * colorCycle;

    for (const dot of dots) {
      const band = Math.floor((dot.x + dot.y - shift + colorCycle) / bandWidth);
      p.fill(ledColors[band % ledColors.length]);
      p.circle(dot.x, dot.y, dotSize);
    }
  };
};

export const drawAssembly: Sketch = (p, container) => {
  const pieces = LOGO_ICON.paths.map((path) => new Path2D(path));

  p.setup = () => {
    p.createCanvas(container.clientWidth, container.clientHeight);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      p.noLoop();
    }
  };

  p.draw = () => {
    p.clear();
    const { scale, x, y } = fitLogo(LOGO_ICON, p);
    p.translate(x, y);
    p.scale(scale);
    const context = p.drawingContext as CanvasRenderingContext2D;

    context.strokeStyle = "#333333";
    context.lineWidth = 1 / scale;
    for (const piece of pieces) {
      context.stroke(piece);
    }

    const progress = Math.min(p.millis() / 1000, 1);
    const offset = (1 - progress) * -40;

    context.save();
    context.translate(offset, offset);
    context.globalAlpha = progress;
    context.fillStyle = COLORS[0];
    context.fill(pieces[0]);
    context.restore();
  };
};

export const drawGlitch: Sketch = (p, container) => {
  p.setup = () => {
    p.createCanvas(container.clientWidth, container.clientHeight);
    const { scale, x, y } = fitLogo(LOGO_ICON, p);
    p.translate(x, y);
    p.scale(scale);

    const context = p.drawingContext as CanvasRenderingContext2D;
    context.fillStyle = COLORS[0];
    for (const path of LOGO_ICON.paths) {
      context.fill(new Path2D(path));
    }
  }
}
