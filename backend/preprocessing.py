"""Canvas adaptation; training preprocessing stays in the immutable export."""

import runpy
from functools import lru_cache
from pathlib import Path
from types import SimpleNamespace

import numpy as np
from PIL import Image

BUNDLE = Path(__file__).resolve().parents[1] / "demo_export"


@lru_cache(maxsize=4)
def _reference(bundle: Path):
    # Lazy loading keeps missing/malformed reference errors inside startup verification.
    # run_path executes the trusted copied source without creating bundle bytecode files.
    return SimpleNamespace(**runpy.run_path(str(bundle / "preprocess_ref.py")))


LIMITS = {"gaussian_noise": 0.3, "gaussian_blur": 1.5, "salt_pepper": 0.2}


def prepare_canvas(image: Image.Image) -> np.ndarray:
    rgba = image.convert("RGBA")
    background = Image.new("RGBA", rgba.size, "white")
    background.alpha_composite(rgba)
    gray = np.asarray(background.convert("L"))
    if gray.mean() > 127:
        gray = 255 - gray
    ys, xs = np.where(gray > 30)
    if not len(xs):
        raise ValueError("Kanvas kosong. Gambar satu digit terlebih dahulu.")
    crop = Image.fromarray(gray[ys.min() : ys.max() + 1, xs.min() : xs.max() + 1])
    scale = 20 / max(crop.size)
    crop = crop.resize(
        (max(1, round(crop.width * scale)), max(1, round(crop.height * scale))),
        Image.Resampling.LANCZOS,
    )
    frame = np.zeros((28, 28), dtype=np.uint8)
    x, y = (28 - crop.width) // 2, (28 - crop.height) // 2
    frame[y : y + crop.height, x : x + crop.width] = np.asarray(crop)
    yy, xx = np.indices(frame.shape)
    mass = frame.sum()
    if not mass:
        raise ValueError("Kanvas kosong setelah diproses.")
    dx = round(14 - (frame * xx).sum() / mass)
    dy = round(14 - (frame * yy).sum() / mass)
    shifted = np.zeros_like(frame)
    sx, sy = max(0, -dx), max(0, -dy)
    tx, ty = max(0, dx), max(0, dy)
    width, height = 28 - abs(dx), 28 - abs(dy)
    if width > 0 and height > 0:
        shifted[ty : ty + height, tx : tx + width] = frame[sy : sy + height, sx : sx + width]
    return shifted


def normalize(raw: np.ndarray, bundle: Path = BUNDLE) -> np.ndarray:
    return _reference(bundle).pad_then_normalize(raw)


def corrupt(image: np.ndarray, kind: str, level: float, bundle: Path = BUNDLE) -> np.ndarray:
    if kind not in LIMITS or not np.isfinite(level) or not 0 <= level <= LIMITS[kind]:
        raise ValueError("Jenis atau intensitas gangguan tidak valid.")
    if level == 0:
        return image.copy()
    return _reference(bundle).apply_corruption(image, kind, level)
