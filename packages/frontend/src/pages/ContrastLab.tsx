import { useState } from "react";
import { useTranslation } from "react-i18next";
import "@fontsource/dm-serif-display/400.css";
import "@fontsource/dm-serif-display/400-italic.css";
import "@fontsource-variable/instrument-sans/index.css";
import { ContrastWorkbench } from "src/features/contrast-lab/ContrastWorkbench";
import { DEFAULT_PAIR } from "src/features/contrast-lab/colorPair";
import "src/pages/contrast-lab.css";

export const ContrastLab = () => {
  const { t } = useTranslation();
  const [pair, setPair] = useState(DEFAULT_PAIR);

  return (
    <main className="contrast-page">
      <div className="contrast-stage">
        <header className="contrast-intro">
          <div>
            <p className="contrast-eyebrow">{t("pages.contrastLab.eyebrow")}</p>
            <h1>
              {t("pages.contrastLab.titleFirstLine")}{" "}
              <em>{t("pages.contrastLab.titleSecondLine")}</em>
            </h1>
          </div>
          <p className="contrast-lede">{t("pages.contrastLab.description")}</p>
        </header>
        <ContrastWorkbench pair={pair} onChange={setPair} />
      </div>

      <footer className="contrast-footer">
        <span>{t("pages.contrastLab.footerLeft")}</span>
        <span>{t("pages.contrastLab.footer")}</span>
      </footer>
    </main>
  );
};
