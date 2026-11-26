import {
  formatHex,
  hsl,
  parse,
  random,
  wcagContrast,
  wcagLuminance,
} from "culori";
import type { ColorPair } from "src/features/contrast-lab/colorPair";

export const WCAG = {
  LARGE: 3,
  AA: 4.5,
  AAA: 7,
  MAX: 21,
} as const;

export type Grade = "aaa" | "aa" | "large" | "fail";

export type Hsl = [hue: number, saturation: number, lightness: number];

const LIGHTNESS_STEP = 0.005;

export const contrastRatio = wcagContrast;

export function parseHex(input: string) {
  const color = parse(`#${input.trim().replace(/^#/, "")}`);
  return color ? formatHex(color) : null;
}

export function hexToHsl(hex: string): Hsl {
  const { h = 0, s, l } = hsl(hex)!;
  return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
}

export function hslToHex([h, s, l]: Hsl) {
  return formatHex({ mode: "hsl", h, s: s / 100, l: l / 100 });
}

export function gradeOf(ratio: number): Grade {
  if (ratio >= WCAG.AAA) {
    return "aaa";
  }
  if (ratio >= WCAG.AA) {
    return "aa";
  }
  if (ratio >= WCAG.LARGE) {
    return "large";
  }
  return "fail";
}

export function formatRatio(ratio: number, language: string, digits = 1) {
  const factor = 10 ** digits;
  return new Intl.NumberFormat(language, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(Math.floor(ratio * factor) / factor);
}

export function formatThreshold(threshold: number, language: string) {
  return formatRatio(threshold, language, Number.isInteger(threshold) ? 0 : 1);
}

export function suggestColor(color: string, fixed: string, target: number) {
  const { h, s, l: start } = hsl(color)!;
  const darkerFirst = wcagLuminance(fixed) > wcagLuminance(color);
  const directions = darkerFirst ? [-1, 1] : [1, -1];

  for (const direction of directions) {
    for (let l = start; l >= 0 && l <= 1; l += direction * LIGHTNESS_STEP) {
      const candidate = formatHex({ mode: "hsl", h, s, l });
      if (contrastRatio(candidate, fixed) >= target) {
        return candidate;
      }
    }
  }
  return null;
}

function randomColor() {
  return formatHex(random());
}

export function randomReadablePair(): ColorPair {
  const pair = { text: randomColor(), background: randomColor() };
  return contrastRatio(pair.text, pair.background) >= WCAG.AA
    ? pair
    : randomReadablePair();
}
