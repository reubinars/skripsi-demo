import { ArrowRight } from "lucide-react";
import type { Prediction } from "../types";
export function InputPreview({
  result,
  loading,
  isPrevious = false,
}: {
  result: Prediction | null;
  loading: boolean;
  isPrevious?: boolean;
}) {
  return (
    <section
      className={`input-preview ${isPrevious ? "is-previous" : ""}`}
      aria-labelledby="preview-title"
    >
      <div className="preview-description">
        <h2 id="preview-title">Yang dilihat model</h2>
        <p>
          {isPrevious
            ? "Masukan hasil sebelumnya; pembaruan belum selesai."
            : "Satu masukan 32 × 32 yang sama untuk keenam model."}
        </p>
      </div>
      <div className="preview-images">
        <figure>
          {result ? (
            <img
              src={result.clean_preview}
              alt="Masukan model bersih setelah normalisasi, 32 kali 32 piksel"
            />
          ) : (
            <div className="preview-placeholder" />
          )}
          <figcaption>Asli</figcaption>
        </figure>
        <ArrowRight size={18} className="preview-arrow" aria-hidden="true" />
        <figure>
          {result ? (
            <img
              src={result.corrupted_preview}
              alt="Masukan model setelah gangguan, 32 kali 32 piksel"
            />
          ) : (
            <div className="preview-placeholder" />
          )}
          <figcaption>
            {isPrevious
              ? "Masukan sebelumnya"
              : loading
                ? "Memproses…"
                : result && result.level > 0
                  ? "Dengan gangguan"
                  : "Masukan aktif"}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
