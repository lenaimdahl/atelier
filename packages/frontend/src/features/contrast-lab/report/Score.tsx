import type { CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import {
  formatRatio,
  formatThreshold,
  gradeOf,
  WCAG,
} from "src/features/contrast-lab/contrast";
import "src/features/contrast-lab/report/Score.css";

const TICKS = [1, WCAG.LARGE, WCAG.AA, WCAG.AAA, WCAG.MAX];

function scalePosition(ratio: number) {
  return `${(Math.log(ratio) / Math.log(WCAG.MAX)) * 100}%`;
}

interface ScoreProps {
  ratio: number;
}

export function Score({ ratio }: ScoreProps) {
  const { t, i18n } = useTranslation();
  const grade = gradeOf(ratio);

  return (
    <div className={`grade-${grade}`}>
      <div className="score-head" aria-live="polite">
        <p className="score-ratio">
          {formatRatio(ratio, i18n.language)}
          <small>: 1</small>
        </p>
        <span className="hallmark">
          {t(`pages.contrastLab.grades.${grade}`)}
        </span>
      </div>
      <div aria-hidden="true">
        <div className="score-track">
          <div className="score-fill" style={{ width: scalePosition(ratio) }} />
        </div>
        <div className="score-ticks">
          {TICKS.map((tick) => (
            <span
              key={tick}
              style={{ "--tick": scalePosition(tick) } as CSSProperties}
            >
              {formatThreshold(tick, i18n.language)}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
