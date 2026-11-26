import { useTranslation } from "react-i18next";
import { formatThreshold, WCAG } from "src/features/contrast-lab/contrast";
import "src/features/contrast-lab/report/ReportCard.css";

const ELEMENTS = [
  { id: "headings", required: WCAG.LARGE, ideal: WCAG.AA },
  { id: "body", required: WCAG.AA, ideal: WCAG.AAA },
  { id: "controls", required: WCAG.LARGE, ideal: null },
] as const;

interface ResultProps {
  ratio: number;
  threshold: number;
}

function Result({ ratio, threshold }: ResultProps) {
  const { t, i18n } = useTranslation();
  const passed = ratio >= threshold;
  return (
    <>
      <span className={`mark ${passed ? "mark-pass" : "mark-fail"}`}>
        {t(`pages.contrastLab.report.${passed ? "pass" : "fail"}`)}
      </span>
      <small className="report-threshold">
        {t("pages.contrastLab.report.from", {
          ratio: formatThreshold(threshold, i18n.language),
        })}
      </small>
    </>
  );
}

interface ReportCardProps {
  ratio: number;
}

export function ReportCard({ ratio }: ReportCardProps) {
  const { t } = useTranslation();

  return (
    <>
      <table className="report">
        <thead>
          <tr>
            <th scope="col">{t("pages.contrastLab.report.element")}</th>
            <th scope="col">
              {t("pages.contrastLab.report.required")}
              <small>WCAG AA</small>
            </th>
            <th scope="col">
              {t("pages.contrastLab.report.ideal")}
              <small>WCAG AAA</small>
            </th>
          </tr>
        </thead>
        <tbody>
          {ELEMENTS.map(({ id, required, ideal }) => (
            <tr key={id}>
              <th scope="row">{t(`pages.contrastLab.report.${id}`)}</th>
              <td>
                <Result ratio={ratio} threshold={required} />
              </td>
              <td>
                {ideal ? (
                  <Result ratio={ratio} threshold={ideal} />
                ) : (
                  <span className="report-none">
                    {t("pages.contrastLab.report.none")}
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="report-note">{t("pages.contrastLab.report.note")}</p>
    </>
  );
}
