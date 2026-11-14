import { COLORS } from "src/features/40c3/palette";
import { fitLogo, LOGO_ICON, LOGO_TEXT, type Sketch } from "src/features/logo-motion/logo";

export const drawGlitch: Sketch = (p, container) => {
  const cursorBlink = 550;
  const startBlinks = 2;
  const startPause = startBlinks * 2 * cursorBlink;
  const keystrokeDelays = [380, 240, 300, 220, 330, 420, 900, 310, 230, 280, 340, 220, 260, 360];
  const typingPause = 2000;
  const glitchDuration = 700;
  const flyPause = 800;
  const flyDuration = 1800;
  const flyStagger = 300;
  const flyDistance = 70;
  const holdDuration = 3500;
  const fadeOutDuration = 800;
  const colorJitter = 0.012;
  const sliceCount = 4;
  const sliceJitter = 0.04;
  const scanlineGap = 3;

  const lettering = { left: 64.5, top: 26.9, width: 73.5, height: 29.6, paths: LOGO_TEXT.paths.slice(0, 14) };
  const letterHeight = 10.8;
  const columnWidth = 9.5;
  const lineHeight = 18.4;
  const cursorWidth = letterHeight * (0.32 / 0.72);
  const firstLineLength = 6;

  const letterPieces = lettering.paths.map((path) => new Path2D(path));
  const iconPieces = LOGO_ICON.paths.map((path) => new Path2D(path));
  const flyDirections = [
    { x: 0, y: -1 },
    { x: -0.42, y: 0.91 },
    { x: 0.91, y: 0.41 },
    { x: -0.92, y: 0.39 },
    { x: 0.38, y: 0.93 },
  ];

  const keystrokeTimes: number[] = [];
  let elapsed = startPause;
  for (const delay of keystrokeDelays) {
    elapsed += delay;
    keystrokeTimes.push(elapsed);
  }
  const typingEnd = elapsed;
  const glitchStart = typingEnd + typingPause;
  const flyStart = glitchStart + glitchDuration + flyPause;
  const flyEnd = flyStart + (iconPieces.length - 1) * flyStagger + flyDuration;
  const loopDuration = flyEnd + holdDuration + fadeOutDuration;

  let reduceMotion = false;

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

  const drawGlitchedLettering = () => {
    const allLetters = letterPieces.length;
    const jitter = () => p.random(-colorJitter, colorJitter) * p.width;
    const context = p.drawingContext as CanvasRenderingContext2D;

    p.blendMode(p.ADD);
    drawLettering(allLetters, false, COLORS[4], jitter(), 0);
    drawLettering(allLetters, false, COLORS[1], jitter(), jitter() * 0.3);
    context.globalAlpha = 0.6;
    drawLettering(allLetters, false, COLORS[7], jitter(), 0);
    context.globalAlpha = 1;
    p.blendMode(p.BLEND);

    for (let slice = 0; slice < sliceCount; slice += 1) {
      const sliceY = p.random(p.height);
      const sliceHeight = p.random(p.height * 0.06) + 2;
      const shift = p.random(-sliceJitter, sliceJitter) * p.width;
      p.copy(0, sliceY, p.width, sliceHeight, shift, sliceY, p.width, sliceHeight);
    }
  };

  const drawFlyingIcon = (time: number, opacity: number) => {
    const context = p.drawingContext as CanvasRenderingContext2D;
    const { scale, x, y } = fitLogo(LOGO_ICON, p);

    iconPieces.forEach((piece, index) => {
      const progress = p.constrain((time - flyStart - index * flyStagger) / flyDuration, 0, 1);
      const eased = 1 - (1 - progress) ** 3;
      const direction = flyDirections[index];
      const distance = (1 - eased) * flyDistance;

      context.save();
      context.translate(x, y);
      context.scale(scale, scale);
      context.translate(direction.x * distance, direction.y * distance);
      context.globalAlpha = progress * opacity;
      context.fillStyle = COLORS[0];
      context.fill(piece);
      context.restore();
    });
  };

  p.setup = () => {
    p.createCanvas(container.clientWidth, container.clientHeight);
    reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      p.noLoop();
    }
  };

  p.draw = () => {
    p.clear();

    const time = reduceMotion ? flyEnd : p.millis() % loopDuration;
    const isTyping = time >= startPause && time < typingEnd;
    const blinkStart = time < startPause ? 0 : typingEnd;
    const isCursorOn = isTyping || Math.floor((time - blinkStart) / cursorBlink) % 2 === 0;

    if (time < glitchStart) {
      const typedCount = keystrokeTimes.filter((keystrokeTime) => time >= keystrokeTime).length;
      drawLettering(typedCount, isCursorOn);
    } else if (time < glitchStart + glitchDuration) {
      const isFlickerOn = Math.sin(p.millis() * 0.047) > -0.4;
      if (isFlickerOn) {
        drawGlitchedLettering();
      } else {
        drawLettering(letterPieces.length, false);
      }
    } else {
      const fadeOut = 1 - p.constrain((time - flyEnd - holdDuration) / fadeOutDuration, 0, 1);
      drawFlyingIcon(time, fadeOut);
    }

    p.noStroke();
    p.fill(0, 19, 0, 115);
    for (let lineY = 0; lineY < p.height; lineY += scanlineGap) {
      p.rect(0, lineY, p.width, 1);
    }
  };
};
