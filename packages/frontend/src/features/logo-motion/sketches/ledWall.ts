import type p5 from "p5";
import { COLORS } from "src/features/40c3/palette";
import { logoGridPoints } from "src/features/logo-motion/logo";
import type { Sketch } from "src/features/logo-motion/useP5Sketch";

export const drawLedWall: Sketch = (p, now) => {
  const spacing = 8;
  const dotSize = 5;
  const bandWidth = 30;
  const loopDuration = 4000;
  const colorCycle = COLORS.length * bandWidth;
  let dots: { x: number; y: number }[] = [];
  let ledColors: p5.Color[] = [];

  p.setup = () => {
    ledColors = COLORS.map((color) => p.color(color));
    dots = logoGridPoints(p, spacing, spacing);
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
