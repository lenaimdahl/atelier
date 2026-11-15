import "src/features/logo-motion/VariantCard.css";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useP5Sketch, type Sketch } from "src/features/logo-motion/logo";
import { drawAssembly } from "src/features/logo-motion/sketches/assembly";
import { drawBinary } from "src/features/logo-motion/sketches/binary";
import { drawEye } from "src/features/logo-motion/sketches/eye";
import { drawLedWall } from "src/features/logo-motion/sketches/ledWall";
import { drawSignalNoise } from "src/features/logo-motion/sketches/signalNoise";
import { drawTileFlip } from "src/features/logo-motion/sketches/tileFlip";

export interface VariantCardProps {
    variant: "signalNoise" | "binary" | "eye" | "tileFlip" | "assembly" | "ledWall";
}

const SKETCHES: Record<VariantCardProps["variant"], Sketch> = {
  signalNoise: drawSignalNoise,
  binary: drawBinary,
  eye: drawEye,
  tileFlip: drawTileFlip,
  assembly: drawAssembly,
  ledWall: drawLedWall,
};

const GIF_NAMES: Record<VariantCardProps["variant"], string> = {
  signalNoise: "40c3-signal-noise",
  binary: "40c3-binary",
  eye: "40c3-eye",
  tileFlip: "40c3-tile-flip",
  assembly: "40c3-assembly",
  ledWall: "40c3-led-wall",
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
