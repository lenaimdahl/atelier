import { BACKGROUND, GREEN, withAlpha } from "src/features/40c3/palette";
import { CIRCLE_PATH_INDEX, fitLogo, LETTER_COUNT, LOGO_TEXT, smooth } from "src/features/logo-motion/logo";
import type { Sketch } from "src/features/logo-motion/useP5Sketch";

export const drawEye: Sketch = (p, now) => {
  const lookDuration = 400;
  const holdDuration = 1000;
  const blinkAt = 4600;
  const blinkDuration = 220;
  const beamSpread = 0.3;
  const beamStrength = 0.6;
  const area = { width: 150, height: LOGO_TEXT.height };
  const circle = { x: 27.18, y: 21.98, radius: 8.17 };
  const eyeWidth = circle.radius * 2.3;
  const eyeOpening = circle.radius * 1.15;
  const irisRadius = 4.1;
  const pupilRadius = 1.8;
  const highlightRadius = 0.7;
  const maxGaze = { x: eyeWidth / 2 - irisRadius - 1.2, y: 1 };
  const figure = { x: 141.5, ground: 56.5 };
  const duckShift = { x: -6, y: 1.8 };
  const reactionDelay = 550;
  const comeOutDelay = 350;
  const duckDuration = 450;
  const lightFade = 250;
  const shadowLength = 12;
  const light = "255, 214, 110";
  const figureColor = [78, 125, 51];
  const eyeWhite = "#fff1d6";
  const irisColor = GREEN;
  const headTilt = 0.25;
  const neck = { x: 0.25, y: -10.15 };
  const figureOutline = [
    [0.55, -10.1], [1, -9.65], [1.15, -8.4], [1.3, -7.6], [1.05, -6.8], [1.1, -5.6],
    [0.9, -4.2], [0.95, -1.8], [0.97, 0], [0.05, 0], [0.12, -0.32], [0.4, -1.8],
    [0.25, -4.3], [-0.05, -1.9], [0.02, 0], [-0.95, 0], [-0.85, -0.32], [-0.45, -1.9],
    [-0.38, -3.3], [-0.4, -4.7], [-0.62, -5.5], [-0.62, -6.8], [-0.58, -8.6], [-0.35, -9.65],
    [-0.1, -10.1],
  ];
  const gazeTargets = [
    { x: 0, y: 0 },
    { x: -0.9, y: 0.3 },
    { x: 0.85, y: 0.45 },
    { x: 0.35, y: -0.75 },
    { x: -0.7, y: -0.45 },
    { x: 0.96, y: 0.24 },
    { x: -0.2, y: 0.9 },
  ];
  const stepDuration = lookDuration + holdDuration;
  const loopDuration = gazeTargets.length * stepDuration;
  const pieces = LOGO_TEXT.paths.map(
    (path, index) => new Path2D(index === CIRCLE_PATH_INDEX ? `${path.split("ZM")[0]}Z` : path),
  );
  const outsideLastLetter = new Path2D();
  outsideLastLetter.rect(0, 0, area.width, area.height);
  outsideLastLetter.addPath(pieces[LETTER_COUNT - 1]);
  const figureDirection = Math.atan2(figure.ground - 6 - circle.y, figure.x - circle.x);

  const gazeAt = (time: number) => {
    const step = Math.floor(time / stepDuration);
    const from = gazeTargets[(step - 1 + gazeTargets.length) % gazeTargets.length];
    const to = gazeTargets[step];
    const move = smooth((time - step * stepDuration) / lookDuration);
    const searching = Math.sin((time / loopDuration) * Math.PI * 2 * 7) * 0.06;
    return {
      x: from.x + (to.x - from.x) * move + searching,
      y: from.y + (to.y - from.y) * move,
    };
  };

  const drawFigure = (context: CanvasRenderingContext2D, color: string, outline: number) => {
    context.fillStyle = color;
    context.strokeStyle = color;
    context.lineJoin = "round";
    context.lineWidth = outline * 2;

    context.beginPath();
    figureOutline.forEach(([pointX, pointY], index) => {
      if (index === 0) {
        context.moveTo(pointX, pointY);
      } else {
        context.lineTo(pointX, pointY);
      }
    });
    context.closePath();
    context.save();
    context.translate(neck.x, neck.y);
    context.rotate(headTilt);
    context.translate(-neck.x, -neck.y);
    context.ellipse(0.12, -10.95, 0.72, 0.9, -0.15, 0, Math.PI * 2);
    context.moveTo(-0.55, -11.12);
    context.lineTo(-0.88, -10.86);
    context.lineTo(-0.55, -10.7);
    context.restore();
    context.fill();
    if (outline > 0) {
      context.stroke();
    }
  };

  const drawGroundShadow = (context: CanvasRenderingContext2D, strength: number) => {
    const pool = context.createRadialGradient(3, 0.4, 0, 3, 0.4, 11);
    pool.addColorStop(0, `rgba(${light}, ${0.45 * strength})`);
    pool.addColorStop(1, `rgba(${light}, 0)`);
    context.fillStyle = pool;
    context.beginPath();
    context.ellipse(3, 0.4, 11, 1.8, 0, 0, Math.PI * 2);
    context.fill();

    const gradient = context.createLinearGradient(0, 0, shadowLength, 0);
    gradient.addColorStop(0, `rgba(0, 0, 0, ${0.45 * strength})`);
    gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
    context.fillStyle = gradient;
    context.beginPath();
    context.moveTo(-0.6, 0);
    context.lineTo(0.7, -0.15);
    context.lineTo(shadowLength, 0.9);
    context.lineTo(shadowLength * 0.9, 1.6);
    context.closePath();
    context.fill();
  };

  const beamProximity = (gaze: { x: number; y: number }) => {
    const direction = Math.atan2(gaze.y, gaze.x);
    const aimDistance = Math.abs(Math.atan2(Math.sin(direction - figureDirection), Math.cos(direction - figureDirection)));
    const strength = Math.min(1, Math.hypot(gaze.x, gaze.y) * 1.4);
    return smooth((beamSpread * 1.6 - aimDistance) / beamSpread) * strength;
  };

  const caughtSteps = gazeTargets.flatMap((target, index) => (beamProximity(target) > 0.5 ? [index] : []));

  const caughtAt = (time: number, { delayIn = 0, delayOut = 0, fade }: { delayIn?: number; delayOut?: number; fade: number }) =>
    Math.max(
      0,
      ...caughtSteps.map((step) => {
        const beamArrives = step * stepDuration + lookDuration / 2;
        const beamLeaves = beamArrives + stepDuration;
        return smooth((time - beamArrives - delayIn) / fade) * (1 - smooth((time - beamLeaves - delayOut) / fade));
      }),
    );

  const fillCircle = (context: CanvasRenderingContext2D, centerX: number, centerY: number, radius: number) => {
    context.beginPath();
    context.arc(centerX, centerY, radius, 0, Math.PI * 2);
    context.fill();
  };

  type Fit = ReturnType<typeof fitLogo>;
  type Point = { x: number; y: number };

  const drawLettering = (context: CanvasRenderingContext2D, { scale, x, y }: Fit) => {
    context.save();
    context.translate(x, y);
    context.scale(scale, scale);
    context.fillStyle = GREEN;
    for (const piece of pieces) {
      context.fill(piece);
    }
    context.restore();
  };

  const drawBeam = (
    context: CanvasRenderingContext2D,
    { scale, x, y }: Fit,
    { iris, direction, strength }: { iris: Point; direction: number; strength: number },
  ) => {
    const originX = x + (circle.x + iris.x) * scale;
    const originY = y + (circle.y + iris.y) * scale;
    const length = Math.hypot(p.width, p.height);
    const gradient = context.createLinearGradient(
      originX,
      originY,
      originX + Math.cos(direction) * length,
      originY + Math.sin(direction) * length,
    );
    gradient.addColorStop(0, `rgba(${light}, ${beamStrength * strength})`);
    gradient.addColorStop(0.9, `rgba(${light}, 0)`);

    context.save();
    context.fillStyle = gradient;
    context.beginPath();
    context.moveTo(originX, originY);
    context.lineTo(
      originX + Math.cos(direction - beamSpread) * length,
      originY + Math.sin(direction - beamSpread) * length,
    );
    context.lineTo(
      originX + Math.cos(direction + beamSpread) * length,
      originY + Math.sin(direction + beamSpread) * length,
    );
    context.closePath();
    context.fill();
    context.restore();
  };

  const drawEyeball = (
    context: CanvasRenderingContext2D,
    { scale, x, y }: Fit,
    { iris, closed }: { iris: Point; closed: number },
  ) => {
    context.save();
    context.translate(x, y);
    context.scale(scale, scale);
    context.translate(circle.x, circle.y);
    const opening = eyeOpening * (1 - closed);
    const eyeShape = new Path2D();
    eyeShape.moveTo(-eyeWidth / 2, 0);
    eyeShape.quadraticCurveTo(0, -opening, eyeWidth / 2, 0);
    eyeShape.quadraticCurveTo(0, opening, -eyeWidth / 2, 0);
    eyeShape.closePath();

    context.fillStyle = eyeWhite;
    context.fill(eyeShape);
    context.clip(eyeShape);
    context.fillStyle = irisColor;
    fillCircle(context, iris.x, iris.y, irisRadius);
    context.fillStyle = BACKGROUND;
    fillCircle(context, iris.x, iris.y, pupilRadius);
    context.fillStyle = "#ffffff";
    fillCircle(context, iris.x - 1.1, iris.y - 1.1, highlightRadius);
    context.restore();
  };

  const drawHidingFigure = (
    context: CanvasRenderingContext2D,
    { scale, x, y }: Fit,
    { duck, lit }: { duck: number; lit: number },
  ) => {
    context.save();
    context.translate(x, y);
    context.scale(scale, scale);
    context.clip(outsideLastLetter, "evenodd");
    context.translate(figure.x + duckShift.x * duck, figure.ground + duckShift.y * duck);
    drawGroundShadow(context, lit);
    drawFigure(context, withAlpha(GREEN, 0.4), 0.25);
    const [red, green, blue] = figureColor.map((value) => Math.round(value * (1 - lit)));
    drawFigure(context, `rgb(${red}, ${green}, ${blue})`, 0);
    context.restore();
  };

  p.draw = () => {
    p.clear();
    const context = p.drawingContext as CanvasRenderingContext2D;
    const fit = fitLogo(area, p);
    const time = now() % loopDuration;
    const gaze = gazeAt(time);
    const blink = (time - blinkAt) / blinkDuration;
    const closed = blink >= 0 && blink <= 1 ? 1 - Math.abs(blink * 2 - 1) : 0;
    const iris = { x: gaze.x * maxGaze.x, y: gaze.y * maxGaze.y };
    const visibility = Math.min(1, Math.hypot(gaze.x, gaze.y) * 1.4) * (1 - closed);
    const lit = caughtAt(time, { fade: lightFade }) * (1 - closed);
    const duck = caughtAt(time, { delayIn: reactionDelay, delayOut: comeOutDelay, fade: duckDuration });

    drawLettering(context, fit);
    if (visibility > 0) {
      drawBeam(context, fit, { iris, direction: Math.atan2(gaze.y, gaze.x), strength: visibility });
    }
    drawEyeball(context, fit, { iris, closed });
    drawHidingFigure(context, fit, { duck, lit });
  };

  return { loopDuration, stillTime: lookDuration };
};
