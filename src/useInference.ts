import { useEffect, useRef, useState } from "react";
import { predict } from "./api";
import type { Prediction, PredictionInput } from "./types";

function sameSource(a: PredictionInput, b: PredictionInput) {
  return (
    a.source === b.source &&
    (a.source === "mnist"
      ? a.sample_index === b.sample_index
      : a.image === b.image)
  );
}

export function useInference(input: PredictionInput | null) {
  const [response, setResponse] = useState<{
    input: PredictionInput;
    data: Prediction;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [failure, setFailure] = useState<{
    input: PredictionInput;
    message: string;
  } | null>(null);
  const sequence = useRef(0);
  useEffect(() => {
    const id = ++sequence.current;
    const controller = new AbortController();
    setFailure(null);
    setResponse((previous) =>
      input && previous && sameSource(input, previous.input) ? previous : null,
    );
    setLoading(!!input);
    if (!input) return;
    const timer = window.setTimeout(() => {
      predict(input, controller.signal)
        .then((data) => {
          if (id === sequence.current && !controller.signal.aborted)
            setResponse({ input, data });
        })
        .catch((error: unknown) => {
          if (id === sequence.current && !controller.signal.aborted)
            setFailure({
              input,
              message:
                error instanceof Error
                  ? error.message
                  : "Prediksi tidak berhasil.",
            });
        })
        .finally(() => {
          if (id === sequence.current) setLoading(false);
        });
    }, 180);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [input]);
  // Filter during render too: clear/new-source actions must not flash retained data.
  const visible =
    input && response && sameSource(input, response.input) ? response : null;
  const error = failure?.input === input ? failure.message : "";
  return {
    result: visible?.data ?? null,
    isPrevious: !!visible && visible.input !== input,
    loading: !!input && (loading || (response?.input !== input && !error)),
    error,
  };
}
