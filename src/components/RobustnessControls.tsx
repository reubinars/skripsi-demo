import { RotateCcw } from "lucide-react";
import type { ReactNode } from "react";
import type { Corruption } from "../types";

export const CORRUPTIONS: Record<
  Corruption,
  {
    label: string;
    short: string;
    max: number;
    step: number;
    marks: number[];
    unit: string;
  }
> = {
  gaussian_noise: {
    label: "Gaussian noise",
    short: "Noise",
    max: 0.3,
    step: 0.01,
    marks: [0, 0.1, 0.2, 0.3],
    unit: "σ",
  },
  gaussian_blur: {
    label: "Gaussian blur",
    short: "Blur",
    max: 1.5,
    step: 0.05,
    marks: [0, 0.5, 1, 1.5],
    unit: "σ",
  },
  salt_pepper: {
    label: "Salt & pepper",
    short: "Salt & pepper",
    max: 0.2,
    step: 0.005,
    marks: [0, 0.05, 0.1, 0.2],
    unit: "fraksi",
  },
};
export function RobustnessControls({
  kind,
  level,
  onKind,
  onLevel,
  children,
}: {
  children?: ReactNode;
  kind: Corruption;
  level: number;
  onKind: (v: Corruption) => void;
  onLevel: (v: number) => void;
}) {
  const config = CORRUPTIONS[kind];
  return (
    <section className="corruption-panel" aria-labelledby="corruption-title">
      <div className="section-heading">
        <h2 id="corruption-title">Uji ketahanan</h2>
        <button
          className="reset-button"
          aria-label="Reset intensitas gangguan"
          title="Kembalikan ke tanpa gangguan"
          onClick={() => onLevel(0)}
          disabled={level === 0}
        >
          <RotateCcw size={16} aria-hidden="true" />
          Nol
        </button>
      </div>
      <div
        className="corruption-types"
        role="group"
        aria-label="Jenis gangguan"
      >
        {(Object.keys(CORRUPTIONS) as Corruption[]).map((key) => (
          <button
            key={key}
            aria-pressed={kind === key}
            className={kind === key ? "selected" : ""}
            onClick={() => onKind(key)}
          >
            {CORRUPTIONS[key].short}
          </button>
        ))}
      </div>
      <div className="slider-label">
        <label htmlFor="robustness">Intensitas gangguan</label>
        <output htmlFor="robustness">
          {config.unit === "σ" && <span>σ</span>}
          {level.toLocaleString("id-ID", { maximumFractionDigits: 3 })}
          {config.unit !== "σ" && <span>{config.unit}</span>}
        </output>
      </div>
      <input
        id="robustness"
        className="intensity-slider"
        type="range"
        min={0}
        max={config.max}
        step={config.step}
        value={level}
        aria-valuetext={`${config.label}, ${level} ${config.unit}`}
        onChange={(event) => onLevel(Number(event.target.value))}
        style={
          { "--fill": `${(level / config.max) * 100}%` } as React.CSSProperties
        }
      />
      <div className="slider-marks" aria-hidden="true">
        {config.marks.map((mark) => (
          <span key={mark} style={{ left: `${(mark / config.max) * 100}%` }}>
            {mark.toLocaleString("id-ID")}
          </span>
        ))}
      </div>
      {children}
    </section>
  );
}
