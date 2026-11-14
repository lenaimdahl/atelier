import { COLORS } from "src/features/40c3/palette";
import { fitLogo, LOGO_ICON, type Sketch } from "src/features/logo-motion/logo";

export const drawAssembly: Sketch = (p, container) => {
  const pieceDuration = 700;
  const pieceDelay = 400;
  const holdDuration = 1800;
  const fadeDuration = 500;
  const flyDistance = 40;
  const pieceColors = [COLORS[0], COLORS[5], COLORS[6], COLORS[7], COLORS[1]];
  const pieces = LOGO_ICON.paths.map((path) => new Path2D(path));
  const buildDuration = (pieces.length - 1) * pieceDelay + pieceDuration;
  const loopDuration = buildDuration + holdDuration + fadeDuration;
  let reduceMotion = false;

  p.setup = () => {
    p.createCanvas(container.clientWidth, container.clientHeight);
    reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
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

    const time = reduceMotion ? buildDuration : p.millis() % loopDuration;
    const fadeOut = 1 - p.constrain((time - buildDuration - holdDuration) / fadeDuration, 0, 1);

    pieces.forEach((piece, index) => {
      const progress = p.constrain((time - index * pieceDelay) / pieceDuration, 0, 1);
      const eased = 1 - (1 - progress) ** 3;
      const offset = (1 - eased) * -flyDistance;

      context.save();
      context.translate(offset, offset);
      context.globalAlpha = progress * fadeOut;
      context.fillStyle = pieceColors[index % pieceColors.length];
      context.fill(piece);
      context.restore();
    });
  };
};
