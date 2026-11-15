import type p5 from "p5";
import { COLORS } from "src/features/40c3/palette";
import { fitLogo, LOGO_ICON, LOGO_TEXT } from "src/features/logo-motion/logo";
import type { Sketch } from "src/features/logo-motion/useP5Sketch";

export const drawTileFlip: Sketch = (p, container, now) => {
  const columns = 10;
  const rows = 8;
  const tileGap = 2;
  const flipDuration = 500;
  const flipStagger = 60;
  const holdDuration = 1800;
  const waveDuration = flipDuration + flipStagger * (columns + rows - 2);
  const halfLoop = holdDuration + waveDuration;
  const loopDuration = 2 * halfLoop;
  let faces: p5.Graphics[] = [];

  const drawLogoInto = (logo: typeof LOGO_ICON) => {
    const buffer = p.createGraphics(p.width, p.height);
    const { scale, x, y } = fitLogo(logo, buffer);
    buffer.translate(x, y);
    buffer.scale(scale);
    const context = buffer.drawingContext as CanvasRenderingContext2D;
    context.fillStyle = COLORS[0];
    for (const path of logo.paths) {
      context.fill(new Path2D(path));
    }
    return buffer;
  };

  p.setup = () => {
    p.createCanvas(container.clientWidth, container.clientHeight);
    faces = [drawLogoInto(LOGO_ICON), drawLogoInto(LOGO_TEXT)];
  };

  p.draw = () => {
    p.clear();
    p.noStroke();

    const time = now() % loopDuration;
    const frontFace = time < halfLoop ? 0 : 1;
    const waveTime = (time % halfLoop) - holdDuration;
    const tileWidth = p.width / columns;
    const tileHeight = p.height / rows;

    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        const progress = p.constrain((waveTime - (column + row) * flipStagger) / flipDuration, 0, 1);
        const angle = progress * Math.PI;
        const face = faces[angle < Math.PI / 2 ? frontFace : 1 - frontFace];
        const squash = Math.abs(Math.cos(angle));

        const tileX = column * tileWidth + tileGap / 2;
        const tileY = row * tileHeight + tileGap / 2;
        const innerWidth = tileWidth - tileGap;
        const innerHeight = tileHeight - tileGap;
        const width = innerWidth * squash;
        const left = tileX + (innerWidth - width) / 2;

        p.fill(117, 180, 75, 22);
        p.rect(left, tileY, width, innerHeight);
        p.image(face, left, tileY, width, innerHeight, tileX, tileY, innerWidth, innerHeight);
        p.fill(0, 19, 0, (1 - squash) * 140);
        p.rect(left, tileY, width, innerHeight);
      }
    }
  };

  return { loopDuration, stillTime: 0 };
};
