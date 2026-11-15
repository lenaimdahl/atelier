import type { Sketch } from "src/features/logo-motion/useP5Sketch";
import { drawAssembly } from "src/features/logo-motion/sketches/assembly";
import { drawBinary } from "src/features/logo-motion/sketches/binary";
import { drawEye } from "src/features/logo-motion/sketches/eye";
import { drawLedWall } from "src/features/logo-motion/sketches/ledWall";
import { drawSignalNoise } from "src/features/logo-motion/sketches/signalNoise";
import { drawTileFlip } from "src/features/logo-motion/sketches/tileFlip";

export const SKETCHES = {
  signalNoise: drawSignalNoise,
  binary: drawBinary,
  eye: drawEye,
  tileFlip: drawTileFlip,
  assembly: drawAssembly,
  ledWall: drawLedWall,
} satisfies Record<string, Sketch>;

export type Variant = keyof typeof SKETCHES;

export const VARIANTS = Object.keys(SKETCHES) as Variant[];
