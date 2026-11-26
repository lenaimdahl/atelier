import { useTranslation } from "react-i18next";
import type { ColorPair } from "src/features/contrast-lab/colorPair";
import "src/features/contrast-lab/poster/ContrastPoster.css";

interface ContrastPosterProps {
  pair: ColorPair;
  title: string;
}

export function ContrastPoster({ pair, title }: ContrastPosterProps) {
  const { t } = useTranslation();

  return (
    <div
      className="contrast-poster"
      style={{ background: pair.background, color: pair.text }}
    >
      <div className="contrast-poster-ui" aria-hidden="true">
        <span className="contrast-poster-button">
          {t("pages.contrastLab.poster.button")}
        </span>
        <u>{t("pages.contrastLab.poster.link")}</u>
      </div>
      <p className="contrast-poster-title">
        {title || t("pages.contrastLab.poster.title")}
      </p>
      <div className="contrast-poster-bottom">
        <p className="contrast-poster-sub">
          {t("pages.contrastLab.poster.subtitle")}
        </p>
        <p className="contrast-poster-body">
          {t("pages.contrastLab.poster.body")}
        </p>
      </div>
    </div>
  );
}
