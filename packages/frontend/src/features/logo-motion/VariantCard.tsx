import "src/features/logo-motion/VariantCard.css";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useP5Sketch } from "src/features/logo-motion/useP5Sketch";
import { SKETCHES, type Variant } from "src/features/logo-motion/variants";

export interface VariantCardProps {
  variant: Variant;
}

const GIF_NAMES: Record<Variant, string> = {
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
    <li className="logo-motion-card">
      <div ref={stageRef} className="logo-motion-stage" />
      <div className="logo-motion-card-text">
        <h2>{t(`pages.logoMotion.variants.${variant}.title`)}</h2>
        <p>{t(`pages.logoMotion.variants.${variant}.description`)}</p>
        <button className="logo-motion-download" type="button" disabled={isSavingGif} onClick={downloadGif}>
          {isSavingGif ? t("pages.logoMotion.savingGif") : t("pages.logoMotion.downloadGif")}
        </button>
      </div>
    </li>
  );
};
