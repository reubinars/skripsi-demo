"""Shared-input evaluation and bounded clean-baseline cache."""

import base64
import hashlib
from collections import OrderedDict
from io import BytesIO
from threading import RLock
from time import perf_counter

import numpy as np
from PIL import Image

from backend.models import ARCHITECTURES, ORIGINS, ModelRegistry
from backend.preprocessing import corrupt, normalize


def png_url(pixels: np.ndarray) -> str:
    image = Image.fromarray(pixels.astype(np.uint8))
    output = BytesIO()
    image.save(output, format="PNG")
    return "data:image/png;base64," + base64.b64encode(output.getvalue()).decode("ascii")


def preview(normalized: np.ndarray) -> str:
    return png_url(np.rint((normalized[0, :, :, 0] + 1) * 127.5).clip(0, 255))


class InferenceService:
    def __init__(self, registry: ModelRegistry):
        self.registry = registry
        with np.load(registry.bundle / "mnist_test.npz") as data:
            self.images, self.labels = data["citra"], data["label"]
        self.cache = OrderedDict()
        self.lock = RLock()

    def sample(self, index: int) -> dict:
        if not 0 <= index < len(self.images):
            raise ValueError("Indeks sampel harus antara 0 dan 9999.")
        return {
            "index": index,
            "label": int(self.labels[index]),
            "image": png_url(self.images[index]),
        }

    def _predict(self, tensor):
        results = {}
        for arch in ARCHITECTURES:
            for origin in ORIGINS:
                start = perf_counter()
                probabilities = self.registry.predict(arch, origin, tensor)[0].tolist()
                milliseconds = (perf_counter() - start) * 1000
                results[arch, origin] = probabilities, milliseconds
        return results

    def evaluate(self, raw: np.ndarray, corruption: str, level: float) -> dict:
        clean = normalize(raw[None], self.registry.bundle)
        altered = corrupt(clean, corruption, level, self.registry.bundle)
        digest = hashlib.sha256(raw.tobytes()).hexdigest()
        with self.lock:
            if digest not in self.cache:
                self.cache[digest] = self._predict(clean.transpose(0, 3, 1, 2))
                if len(self.cache) > 32:
                    self.cache.popitem(last=False)
            self.cache.move_to_end(digest)
            baseline = self.cache[digest]
            current = baseline if level == 0 else self._predict(altered.transpose(0, 3, 1, 2))
        models = []
        for arch in ARCHITECTURES:
            for origin in ORIGINS:
                probabilities, milliseconds = current[arch, origin]
                clean_probabilities = baseline[arch, origin][0]
                models.append(
                    {
                        **self.registry.entries[arch, origin],
                        "probabilities": probabilities,
                        "clean_probabilities": clean_probabilities,
                        "prediction": int(np.argmax(probabilities)),
                        "clean_prediction": int(np.argmax(clean_probabilities)),
                        "inference_ms": milliseconds,
                    }
                )
        return {
            "models": models,
            "clean_preview": preview(clean),
            "corrupted_preview": preview(altered),
            "input_digest": digest,
            "corruption": corruption,
            "level": level,
        }
