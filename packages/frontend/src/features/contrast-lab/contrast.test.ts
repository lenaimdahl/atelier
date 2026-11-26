import { describe, expect, test } from "vitest";
import {
  contrastRatio,
  formatRatio,
  formatThreshold,
  gradeOf,
  hexToHsl,
  hslToHex,
  parseHex,
  randomReadablePair,
  suggestColor,
  WCAG,
} from "src/features/contrast-lab/contrast";

describe("contrastRatio", () => {
  test("black on white is 21:1", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
  });

  test("is the same in both directions", () => {
    expect(contrastRatio("#9fa4e8", "#0033fe")).toBe(
      contrastRatio("#0033fe", "#9fa4e8"),
    );
  });

  test("matches a known value", () => {
    expect(contrastRatio("#767676", "#ffffff")).toBeCloseTo(4.54, 2);
  });
});

test("grades by the WCAG thresholds", () => {
  expect(gradeOf(2.9)).toBe("fail");
  expect(gradeOf(3)).toBe("large");
  expect(gradeOf(4.5)).toBe("aa");
  expect(gradeOf(7)).toBe("aaa");
});

test("formatRatio never rounds up", () => {
  expect(formatRatio(4.4999, "en")).toBe("4.4");
  expect(formatRatio(4.56, "de")).toBe("4,5");
  expect(formatRatio(21, "en", 2)).toBe("21.00");
});

test("formatThreshold drops the decimals of whole numbers", () => {
  expect(formatThreshold(3, "en")).toBe("3");
  expect(formatThreshold(4.5, "de")).toBe("4,5");
});

test("parseHex normalizes hex colors and rejects the rest", () => {
  expect(parseHex("#75b44b")).toBe("#75b44b");
  expect(parseHex(" 75B44B ")).toBe("#75b44b");
  expect(parseHex("#fff")).toBe("#ffffff");
  expect(parseHex("red")).toBeNull();
  expect(parseHex("#75b44g")).toBeNull();
});

describe("suggestColor", () => {
  test("finds a color that reaches the target", () => {
    const suggestion = suggestColor("#9fa4e8", "#0033fe", WCAG.AA);
    expect(suggestion).not.toBeNull();
    expect(contrastRatio(suggestion!, "#0033fe")).toBeGreaterThanOrEqual(
      WCAG.AA,
    );
  });

  test("darkens text on a light background", () => {
    const suggestion = suggestColor("#8a8f98", "#ffffff", WCAG.AA)!;
    expect(parseInt(suggestion.slice(1, 3), 16)).toBeLessThan(0x8a);
  });

  test("returns null when no lightness reaches the target", () => {
    expect(suggestColor("#777777", "#777777", WCAG.MAX)).toBeNull();
  });
});

test("converts between hex and HSL", () => {
  expect(hexToHsl("#ff0000")).toEqual([0, 100, 50]);
  expect(hslToHex([0, 100, 50])).toBe("#ff0000");
  expect(hslToHex([120, 100, 50])).toBe("#00ff00");
  expect(hslToHex([0, 0, 100])).toBe("#ffffff");
  expect(hslToHex([220, 52, 16])).toBe(
    hslToHex(hexToHsl(hslToHex([220, 52, 16]))),
  );
});

test("randomReadablePair always meets the AA requirement", () => {
  for (let i = 0; i < 20; i++) {
    const { text, background } = randomReadablePair();
    expect(parseHex(text)).toBe(text);
    expect(contrastRatio(text, background)).toBeGreaterThanOrEqual(WCAG.AA);
  }
});
