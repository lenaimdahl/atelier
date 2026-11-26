import { useTranslation } from "react-i18next";
import type { ColorPair } from "src/features/contrast-lab/colorPair";
import {
  contrastRatio,
  formatRatio,
  suggestColor,
  WCAG,
} from "src/features/contrast-lab/contrast";
import "src/features/contrast-lab/report/Suggestions.css";

function nextTarget(ratio: number) {
  if (ratio < WCAG.AA) {
    return WCAG.AA;
  }
  if (ratio < WCAG.AAA) {
    return WCAG.AAA;
  }
  return null;
}

interface SuggestionsProps {
  pair: ColorPair;
  ratio: number;
  onChange: (pair: ColorPair) => void;
}

export function Suggestions({ pair, ratio, onChange }: SuggestionsProps) {
  const { t, i18n } = useTranslation();
  const target = nextTarget(ratio);

  if (!target) {
    return (
      <p className="remark-title">{t("pages.contrastLab.remark.perfect")}</p>
    );
  }

  const suggestions = [
    {
      slot: "text" as const,
      hex: suggestColor(pair.text, pair.background, target),
      against: pair.background,
    },
    {
      slot: "background" as const,
      hex: suggestColor(pair.background, pair.text, target),
      against: pair.text,
    },
  ];

  return (
    <div className="remark">
      <p className="remark-title">{t("pages.contrastLab.remark.improve")}</p>
      <p className="remark-goal">
        {t(
          `pages.contrastLab.remark.${target === WCAG.AA ? "goalAa" : "goalAaa"}`,
        )}
      </p>
      {suggestions.map(
        ({ slot, hex, against }) =>
          hex && (
            <div key={slot} className="remark-row">
              <i style={{ background: hex }} />
              <span>
                {t(`pages.contrastLab.${slot}`)} <b>{hex}</b>{" "}
                {formatRatio(contrastRatio(hex, against), i18n.language)} : 1
              </span>
              <button
                type="button"
                className="contrast-action"
                onClick={() => onChange({ ...pair, [slot]: hex })}
              >
                {t("pages.contrastLab.apply")}
              </button>
            </div>
          ),
      )}
    </div>
  );
}
