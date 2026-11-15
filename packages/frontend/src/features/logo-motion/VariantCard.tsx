import "src/features/logo-motion/VariantCard.css";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import assemblyGif from "src/features/logo-motion/gifs/40c3-assembly.gif";
import binaryGif from "src/features/logo-motion/gifs/40c3-binary.gif";
import eyeGif from "src/features/logo-motion/gifs/40c3-eye.gif";
import ledWallGif from "src/features/logo-motion/gifs/40c3-led-wall.gif";
import signalNoiseGif from "src/features/logo-motion/gifs/40c3-signal-noise.gif";
import tileFlipGif from "src/features/logo-motion/gifs/40c3-tile-flip.gif";
import { useP5Sketch } from "src/features/logo-motion/useP5Sketch";
import { SKETCHES, type Variant } from "src/features/logo-motion/variants";

export interface VariantCardProps {
  variant: Variant;
}

const GIFS: Record<Variant, { url: string; fileName: string }> = {
  signalNoise: { url: signalNoiseGif, fileName: "40c3-signal-noise.gif" },
  binary: { url: binaryGif, fileName: "40c3-binary.gif" },
  eye: { url: eyeGif, fileName: "40c3-eye.gif" },
  tileFlip: { url: tileFlipGif, fileName: "40c3-tile-flip.gif" },
  assembly: { url: assemblyGif, fileName: "40c3-assembly.gif" },
  ledWall: { url: ledWallGif, fileName: "40c3-led-wall.gif" },
};

export const VariantCard = ({ variant }: VariantCardProps) => {
  const { t } = useTranslation();
  const stageRef = useRef<HTMLDivElement>(null);
  useP5Sketch(stageRef, SKETCHES[variant], t(`pages.logoMotion.variants.${variant}.imageLabel`));

  return (
    <li className="logo-motion-card">
      <div ref={stageRef} className="logo-motion-stage" />
      <div className="logo-motion-card-text">
        <h2>{t(`pages.logoMotion.variants.${variant}.title`)}</h2>
        <p>{t(`pages.logoMotion.variants.${variant}.description`)}</p>
        <a className="logo-motion-download" href={GIFS[variant].url} download={GIFS[variant].fileName}>
          {t("pages.logoMotion.downloadGif")}
        </a>
      </div>
    </li>
  );
};
