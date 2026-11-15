import "src/features/logo-motion/VariantCard.css";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useP5Sketch, type Sketch } from "src/features/logo-motion/logo";
import { drawAssembly } from "src/features/logo-motion/sketches/assembly";
import { drawBinary } from "src/features/logo-motion/sketches/binary";
import { drawEye } from "src/features/logo-motion/sketches/eye";
import { drawGlitch } from "src/features/logo-motion/sketches/glitch";
import { drawLed } from "src/features/logo-motion/sketches/ledWall";
import { drawTiles } from "src/features/logo-motion/sketches/tiles";

export interface VariantCardProps {
    variant: "ledWall" | "assembly" | "glitch" | "binary" | "tiles" | "eye";
}

const SKETCHES: Record<VariantCardProps["variant"], Sketch> = {
  ledWall: drawLed,
  assembly: drawAssembly,
  glitch: drawGlitch,
  binary: drawBinary,
  tiles: drawTiles,
  eye: drawEye,
};

const GIF_NAMES: Record<VariantCardProps["variant"], string> = {
  ledWall: "40c3-led-wall",
  assembly: "40c3-assembly",
  glitch: "40c3-signal-noise",
  binary: "40c3-binary",
  tiles: "40c3-tile-flip",
  eye: "40c3-eye",
};

export const VariantCard = ({ variant }: VariantCardProps) => {
     const { t } = useTranslation();
     const stageRef = useRef<HTMLDivElement>(null);
     const saveGif = useP5Sketch(stageRef, SKETCHES[variant], t(`pages.logoMotion.variants.${variant}.imageLabel`));
     const [isSavingGif, setIsSavingGif] = useState(false);

     const downloadGif = async () => {
       setIsSavingGif(true);
       try {
         await saveGif(GIF_NAMES[variant]);
       } finally {
         setIsSavingGif(false);
       }
     };

    return (
        <li key={variant} className="logo-motion-card">
          <div ref={stageRef} className="logo-motion-stage" />
            <div className="logo-motion-card-text">
              <h2>{t(`pages.logoMotion.variants.${variant}.title`)}</h2>
              <p>{t(`pages.logoMotion.variants.${variant}.description`)}</p>
              <button className="logo-motion-download" type="button" disabled={isSavingGif} onClick={downloadGif}>
                {isSavingGif ? t("pages.logoMotion.savingGif") : t("pages.logoMotion.downloadGif")}
              </button>
            </div>
        </li>
    )
}
