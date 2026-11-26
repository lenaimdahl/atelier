import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { ColorPair } from "src/features/contrast-lab/colorPair";
import { ColorPicker } from "src/features/contrast-lab/color-picker/ColorPicker";
import {
  contrastRatio,
  randomReadablePair,
} from "src/features/contrast-lab/contrast";
import { ContrastPoster } from "src/features/contrast-lab/poster/ContrastPoster";
import { ReportCard } from "src/features/contrast-lab/report/ReportCard";
import { Score } from "src/features/contrast-lab/report/Score";
import { Suggestions } from "src/features/contrast-lab/report/Suggestions";
import "src/features/contrast-lab/styles.css";

interface RandomButtonProps {
  className: string;
  onChange: (pair: ColorPair) => void;
}

function RandomButton({ className, onChange }: RandomButtonProps) {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      className={`contrast-action ${className}`}
      onClick={() => onChange(randomReadablePair())}
    >
      {t("pages.contrastLab.randomize")}
    </button>
  );
}

interface ContrastWorkbenchProps {
  pair: ColorPair;
  onChange: (pair: ColorPair) => void;
}

export function ContrastWorkbench({ pair, onChange }: ContrastWorkbenchProps) {
  const { t } = useTranslation();
  const [title, setTitle] = useState("");
  const ratio = contrastRatio(pair.text, pair.background);

  return (
    <div className="contrast-desk">
      <RandomButton className="contrast-random-mobile" onChange={onChange} />
      <ContrastPoster pair={pair} title={title} />

      <section
        className="contrast-score contrast-panel"
        aria-labelledby="contrast-score-title"
      >
        <h2 id="contrast-score-title" className="contrast-label">
          {t("pages.contrastLab.report.title")}
        </h2>
        <Score ratio={ratio} />
        <ReportCard ratio={ratio} />
        <Suggestions pair={pair} ratio={ratio} onChange={onChange} />
      </section>

      <section
        className="contrast-controls"
        aria-label={t("pages.contrastLab.colorsLabel")}
      >
        <ColorPicker
          label={t("pages.contrastLab.text")}
          value={pair.text}
          onChange={(text) => onChange({ ...pair, text })}
        />
        <ColorPicker
          label={t("pages.contrastLab.background")}
          value={pair.background}
          onChange={(background) => onChange({ ...pair, background })}
        />
        <div className="contrast-extras contrast-panel">
          <label className="contrast-title-field">
            <span className="contrast-label">
              {t("pages.contrastLab.titleField")}
            </span>
            <input
              value={title}
              maxLength={60}
              placeholder={t("pages.contrastLab.poster.title")}
              onChange={(event) => setTitle(event.currentTarget.value)}
            />
          </label>
          <button
            type="button"
            className="contrast-swap"
            onClick={() =>
              onChange({ text: pair.background, background: pair.text })
            }
          >
            {t("pages.contrastLab.swap")}
          </button>
          <RandomButton
            className="contrast-random-desktop"
            onChange={onChange}
          />
        </div>
      </section>
    </div>
  );
}
