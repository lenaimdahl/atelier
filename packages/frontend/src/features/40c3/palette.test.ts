import { expect, test } from "vitest";
import { withAlpha } from "src/features/40c3/palette";

test("turns a hex color into rgba with the given alpha", () => {
  expect(withAlpha("#75b44b", 0.4)).toBe("rgba(117, 180, 75, 0.4)");
});
