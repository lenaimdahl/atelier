import { COLORS } from "src/features/40c3/palette";
import { fitLogo, LETTER_COUNT, LOGO_ICON, LOGO_TEXT } from "src/features/logo-motion/logo";
import type { Sketch } from "src/features/logo-motion/useP5Sketch";

export const drawSignalNoise: Sketch = (p, container, now) => {
  const cursorBlink = 450;
  const startBlinks = 2;
  const startPause = startBlinks * 2 * cursorBlink;
  const keystrokeDelays = [260, 220, 250, 210, 240, 280, 520, 220, 250, 230, 240, 210, 250, 260];
  const typingPause = 1700;
  const takeoverDuration = 2200;
  const glitchStep = 90;
  const aftershocks = [
    { start: 450, duration: 140, strength: 0.5 },
    { start: 1250, duration: 90, strength: 0.25 },
  ];
  const holdDuration = 3500;
  const fadeOutDuration = 800;
  const colorJitter = 0.012;
  const sliceJitter = 0.04;
  const scanlineGap = 3;

  const lettering = { left: 64.5, top: 26.9, width: 73.5, height: 29.6, paths: LOGO_TEXT.paths.slice(0, LETTER_COUNT) };
  const letterHeight = 10.8;
  const columnWidth = 9.5;
  const lineHeight = 18.4;
  const cursorWidth = letterHeight * (0.32 / 0.72);
  const firstLineLength = 6;

  const letterPieces = lettering.paths.map((path) => new Path2D(path));
  const iconPieces = LOGO_ICON.paths.map((path) => new Path2D(path));

  const keystrokeTimes: number[] = [];
  let elapsed = startPause;
  for (const delay of keystrokeDelays) {
    elapsed += delay;
    keystrokeTimes.push(elapsed);
  }
  const typingEnd = elapsed;
  const takeoverStart = typingEnd + typingPause;
  const takeoverEnd = takeoverStart + takeoverDuration;
  const loopDuration = takeoverEnd + holdDuration + fadeOutDuration;

  let rows: { top: number; height: number; threshold: number }[] = [];

  const smooth = (value: number) => {
    const clamped = p.constrain(value, 0, 1);
    return clamped * clamped * (3 - 2 * clamped);
  };

  const drawLettering = (typedCount: number, showCursor: boolean, color = COLORS[0], shiftX = 0, shiftY = 0) => {
    const context = p.drawingContext as CanvasRenderingContext2D;
    const { scale, x, y } = fitLogo(lettering, p);

    context.save();
    context.translate(x + shiftX, y + shiftY);
    context.scale(scale, scale);
    context.translate(-lettering.left, -lettering.top);
    context.fillStyle = color;
    for (const piece of letterPieces.slice(0, typedCount)) {
      context.fill(piece);
    }

    if (showCursor) {
      const line = typedCount < firstLineLength ? 0 : 1;
      const column = line === 0 ? typedCount : typedCount - firstLineLength;
      const cursorX = lettering.left + column * columnWidth;
      const cursorY = lettering.top + line * lineHeight;
      context.fillRect(cursorX, cursorY, cursorWidth, letterHeight);
    }
    context.restore();
  };

  const drawIcon = (color = COLORS[0], shiftX = 0, shiftY = 0) => {
    const context = p.drawingContext as CanvasRenderingContext2D;
    const { scale, x, y } = fitLogo(LOGO_ICON, p);

    context.save();
    context.translate(x + shiftX, y + shiftY);
    context.scale(scale, scale);
    context.fillStyle = color;
    for (const piece of iconPieces) {
      context.fill(piece);
    }
    context.restore();
  };

  const drawAllLetters = (color: string, shiftX: number, shiftY: number) => {
    drawLettering(letterPieces.length, false, color, shiftX, shiftY);
  };

  const drawSignal = (time: number, logoShare: number, intensity: number) => {
    const context = p.drawingContext as CanvasRenderingContext2D;

    p.randomSeed(Math.floor(time / glitchStep));
    for (const row of rows) {
      const drawShape = row.threshold < logoShare ? drawIcon : drawAllLetters;
      const shift = p.random(-1, 1) * sliceJitter * p.width * intensity;
      const jitter = () => p.random(-1, 1) * colorJitter * p.width * intensity;

      context.save();
      context.beginPath();
      context.rect(0, row.top, p.width, row.height);
      context.clip();
      drawShape(COLORS[0], shift, 0);
      if (intensity > 0) {
        p.blendMode(p.ADD);
        context.globalAlpha = intensity * 0.8;
        drawShape(COLORS[4], shift + jitter(), 0);
        drawShape(COLORS[1], shift + jitter(), jitter() * 0.3);
        context.globalAlpha = intensity * 0.5;
        drawShape(COLORS[7], shift + jitter(), 0);
        p.blendMode(p.BLEND);
      }
      context.restore();
    }
  };

  p.setup = () => {
    p.createCanvas(container.clientWidth, container.clientHeight);

    rows = [];
    for (let top = 0; top < p.height; ) {
      const height = p.random(p.height * 0.025, p.height * 0.09);
      rows.push({ top, height, threshold: p.random() });
      top += height;
    }
  };

  p.draw = () => {
    p.clear();

    const time = now() % loopDuration;
    const isTyping = time >= startPause && time < typingEnd;
    const blinkStart = time < startPause ? 0 : typingEnd;
    const isCursorOn = isTyping || Math.floor((time - blinkStart) / cursorBlink) % 2 === 0;

    if (time < takeoverStart) {
      const typedCount = keystrokeTimes.filter((keystrokeTime) => time >= keystrokeTime).length;
      drawLettering(typedCount, isCursorOn);
    } else if (time < takeoverEnd) {
      const progress = (time - takeoverStart) / takeoverDuration;
      const isFlickerOn = Math.sin(time * 0.047) > -0.4;
      const logoShare = smooth(progress / 0.85);
      const intensity = smooth(progress / 0.1) * (1 - smooth((progress - 0.6) / 0.4)) * (isFlickerOn ? 1 : 0);
      drawSignal(time, logoShare, intensity);
    } else {
      const sinceTakeover = time - takeoverEnd;
      const aftershock = aftershocks.find(
        (shock) => sinceTakeover >= shock.start && sinceTakeover < shock.start + shock.duration,
      );
      if (aftershock) {
        drawSignal(time, 1, aftershock.strength);
      } else {
        const context = p.drawingContext as CanvasRenderingContext2D;
        context.globalAlpha = 1 - p.constrain((sinceTakeover - holdDuration) / fadeOutDuration, 0, 1);
        drawIcon();
        context.globalAlpha = 1;
      }
    }

    p.noStroke();
    p.fill(0, 19, 0, 115);
    for (let lineY = 0; lineY < p.height; lineY += scanlineGap) {
      p.rect(0, lineY, p.width, 1);
    }
  };

  return { loopDuration, stillTime: takeoverEnd };
};
