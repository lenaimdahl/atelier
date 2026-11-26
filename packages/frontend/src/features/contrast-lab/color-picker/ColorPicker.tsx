import Wheel from "@uiw/react-color-wheel";
import type { CSSProperties } from "react";
import { useId } from "react";
import { useTranslation } from "react-i18next";
import {
  type Hsl,
  hexToHsl,
  hslToHex,
  parseHex,
} from "src/features/contrast-lab/contrast";
import "src/features/contrast-lab/color-picker/ColorPicker.css";

const SLIDERS = [
  { id: "hue", max: 360, unit: "°" },
  { id: "saturation", max: 100, unit: "%" },
  { id: "lightness", max: 100, unit: "%" },
] as const;

interface ColorPickerProps {
  label: string;
  value: string;
  onChange: (hex: string) => void;
}

export function ColorPicker({ label, value, onChange }: ColorPickerProps) {
  const { t } = useTranslation();
  const wheelId = useId();
  const hsl = hexToHsl(value);
  const [hue, saturation, lightness] = hsl;

  const changeSlider = (index: number, amount: number) => {
    const next: Hsl = [...hsl];
    next[index] = amount;
    onChange(hslToHex(next));
  };

  const commitHex = (input: HTMLInputElement) => {
    const hex = parseHex(input.value);
    if (hex) {
      onChange(hex);
    } else {
      input.value = value;
    }
  };

  const trackStyle = {
    "--hue": hue,
    "--sat": `${saturation}%`,
    "--light": `${lightness}%`,
  } as CSSProperties;

  return (
    <fieldset className="picker contrast-panel" style={trackStyle}>
      <legend className="contrast-label">{label}</legend>
      <div className="picker-top">
        <button
          type="button"
          className="picker-swatch"
          style={{ background: value }}
          popoverTarget={wheelId}
          aria-label={t("pages.contrastLab.wheelOpen", { slot: label })}
        />
        <input
          key={value}
          className="picker-hex"
          defaultValue={value}
          maxLength={7}
          spellCheck={false}
          aria-label={t("pages.contrastLab.hexLabel", { slot: label })}
          onBlur={(event) => commitHex(event.currentTarget)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              commitHex(event.currentTarget);
            }
          }}
        />
      </div>

      {SLIDERS.map(({ id, max, unit }, index) => (
        <label key={id} className={`picker-slider picker-${id}`}>
          <span>{t(`pages.contrastLab.sliders.${id}`)}</span>
          <input
            type="range"
            min={0}
            max={max}
            value={hsl[index]}
            onChange={(event) =>
              changeSlider(index, Number(event.currentTarget.value))
            }
          />
          <output>
            {hsl[index]}
            {unit}
          </output>
        </label>
      ))}

      <div className="wheel-popover" id={wheelId} popover="auto">
        <Wheel
          color={value}
          width={240}
          height={240}
          onChange={(color) => onChange(color.hex)}
        />
      </div>
    </fieldset>
  );
}
