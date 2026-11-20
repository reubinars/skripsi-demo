import { useCallback, useEffect, useRef } from "react";
import type { Sample } from "../types";

interface Props {
  clearKey: number;
  sample: Sample | null;
  hasDrawing: boolean;
  onBegin: () => void;
  onComplete: (image: string) => void;
}
export function DigitCanvas({
  clearKey,
  sample,
  hasDrawing,
  onBegin,
  onComplete,
}: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const activePointer = useRef<number | null>(null);
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);
  const finishStroke = useCallback(
    (canvas: HTMLCanvasElement, pointerId: number) => {
      if (activePointer.current !== pointerId) return;
      activePointer.current = null;
      if (canvas.hasPointerCapture(pointerId))
        canvas.releasePointerCapture(pointerId);
      onCompleteRef.current(canvas.toDataURL("image/png"));
    },
    [],
  );
  useEffect(() => {
    const canvas = ref.current!;
    const endOnBlur = () => {
      const pointerId = activePointer.current;
      if (pointerId !== null) finishStroke(canvas, pointerId);
    };
    window.addEventListener("blur", endOnBlur);
    return () => {
      window.removeEventListener("blur", endOnBlur);
      const pointerId = activePointer.current;
      activePointer.current = null;
      if (pointerId !== null && canvas.hasPointerCapture(pointerId))
        canvas.releasePointerCapture(pointerId);
    };
  }, [finishStroke]);
  useEffect(() => {
    const canvas = ref.current!;
    const pointerId = activePointer.current;
    activePointer.current = null;
    if (pointerId !== null && canvas.hasPointerCapture(pointerId))
      canvas.releasePointerCapture(pointerId);
    const context = canvas.getContext("2d")!;
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.lineCap = "round";
    context.lineJoin = "round";
    context.lineWidth = 36;
    context.strokeStyle = "#172033";
  }, [clearKey]);
  const point = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return [
      ((event.clientX - rect.left) * 560) / rect.width,
      ((event.clientY - rect.top) * 560) / rect.height,
    ] as const;
  };
  return (
    <div className={`canvas-board ${sample ? "sample-active" : ""}`}>
      <canvas
        ref={ref}
        width={560}
        height={560}
        aria-label="Kanvas untuk menggambar satu digit. Gunakan tombol Contoh MNIST sebagai alternatif keyboard."
        onPointerDown={(event) => {
          if (
            event.button !== 0 ||
            !event.isPrimary ||
            activePointer.current !== null
          )
            return;
          activePointer.current = event.pointerId;
          event.currentTarget.setPointerCapture(event.pointerId);
          onBegin();
          const context = event.currentTarget.getContext("2d")!;
          const [x, y] = point(event);
          context.fillStyle = "#172033";
          context.beginPath();
          context.arc(x, y, 18, 0, Math.PI * 2);
          context.fill();
          context.beginPath();
          context.moveTo(x, y);
        }}
        onPointerMove={(event) => {
          if (activePointer.current !== event.pointerId) return;
          const context = event.currentTarget.getContext("2d")!;
          context.lineTo(...point(event));
          context.stroke();
        }}
        onPointerUp={(event) =>
          finishStroke(event.currentTarget, event.pointerId)
        }
        onPointerCancel={(event) =>
          finishStroke(event.currentTarget, event.pointerId)
        }
        onLostPointerCapture={(event) =>
          finishStroke(event.currentTarget, event.pointerId)
        }
      />
      <span className="writing-guides" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
      {!hasDrawing && !sample && (
        <div className="canvas-placeholder" aria-hidden="true">
          <svg className="trace-digit" viewBox="0 0 200 240">
            <text x="100" y="196" textAnchor="middle">
              7
            </text>
          </svg>
          <span>Tulis satu digit di sini</span>
          <small>0–9 · mouse atau sentuhan</small>
        </div>
      )}
      {sample && (
        <div className="sample-image">
          <img
            src={sample.image}
            alt={`Sampel MNIST dengan label asli ${sample.label}`}
          />
          <span>
            MNIST #{sample.index} · Label asli: {sample.label}
          </span>
        </div>
      )}
    </div>
  );
}
