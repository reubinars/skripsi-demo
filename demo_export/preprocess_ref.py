"""preprocess_ref.py — salinan VERBATIM dari proyek skripsi.

JANGAN diubah. Dibangkitkan otomatis oleh export_demo.py dengan
inspect.getsource dari common/data.py dan common/corrupt.py.

  pad_then_normalize : prapemrosesan yang IDENTIK dengan pelatihan
  apply_corruption   : sembilan gangguan pada penelitian (RM 2)

Hanya butuh numpy dan hashlib.
"""

import hashlib
from typing import Tuple

import numpy as np

INPUT_SIZE = 32
GANGGUAN: Tuple[Tuple[str, float], ...] = (('gaussian_noise', 0.1), ('gaussian_noise', 0.2), ('gaussian_noise', 0.3), ('gaussian_blur', 0.5), ('gaussian_blur', 1.0), ('gaussian_blur', 1.5), ('salt_pepper', 0.05), ('salt_pepper', 0.1), ('salt_pepper', 0.2))


def pad_then_normalize(x_uint8: np.ndarray, input_size: int = INPUT_SIZE) -> np.ndarray:
    """Padding pada skala mentah [0,255] lalu normalisasi ke [-1,1].

    Urutan ini penting: bingkai diisi 0 pada skala mentah, yang setelah
    normalisasi menjadi -1, yaitu warna latar MNIST. Kalau normalisasi
    dilakukan lebih dahulu, bingkai bernilai 0 pada skala [-1,1], yaitu abu-abu.
    """
    pad = max((input_size - x_uint8.shape[1]) // 2, 0)
    if pad > 0:
        x_uint8 = np.pad(x_uint8, ((0, 0), (pad, pad), (pad, pad)),
                         mode="constant", constant_values=0)
    x = x_uint8.astype(np.float32) / 255.0
    x = (x - 0.5) / 0.5
    return np.ascontiguousarray(x[..., None])          # NHWC, float32


def nama_kondisi(jenis: str, level: float) -> str:
    return f"{jenis}_{level:g}"


def _seed_gangguan(jenis: str, level: float) -> np.random.SeedSequence:
    import hashlib
    tag = int(hashlib.sha256(nama_kondisi(jenis, level).encode()).hexdigest()[:8], 16)
    return np.random.SeedSequence([20250821, tag])


def gaussian_kernel2d(sigma: float) -> np.ndarray:
    radius = int(round(3 * sigma))
    k = np.arange(2 * radius + 1, dtype=np.float64) - radius
    k1 = np.exp(-(k ** 2) / (2.0 * sigma ** 2))
    k1 /= k1.sum()
    k2 = np.outer(k1, k1)
    return (k2 / k2.sum()).astype(np.float32)


def _blur(x: np.ndarray, sigma: float) -> np.ndarray:
    """Konvolusi separabel dengan padding konstan -1 (latar MNIST)."""
    ker = gaussian_kernel2d(sigma)
    k1 = ker[ker.shape[0] // 2, :] / ker[ker.shape[0] // 2, :].sum()
    r = len(k1) // 2
    y = x[..., 0].astype(np.float32)
    p = np.pad(y, ((0, 0), (0, 0), (r, r)), mode="constant", constant_values=-1.0)
    y = np.einsum("nhwk,k->nhw", np.lib.stride_tricks.sliding_window_view(p, len(k1), axis=2),
                  k1.astype(np.float32))
    p = np.pad(y, ((0, 0), (r, r), (0, 0)), mode="constant", constant_values=-1.0)
    y = np.einsum("nkhw,k->nhw",
                  np.moveaxis(np.lib.stride_tricks.sliding_window_view(p, len(k1), axis=1), 3, 1),
                  k1.astype(np.float32))
    return y[..., None].astype(np.float32)


def apply_corruption(x: np.ndarray, jenis: str, level: float) -> np.ndarray:
    """Terapkan satu gangguan pada citra ternormalisasi [-1, 1] (NHWC)."""
    g = np.random.default_rng(_seed_gangguan(jenis, level))
    if jenis == "gaussian_noise":
        y = x + g.normal(0.0, level, x.shape).astype(np.float32)
    elif jenis == "gaussian_blur":
        y = _blur(x, level)
    elif jenis == "salt_pepper":
        r = g.random(x.shape, dtype=np.float32)
        y = x.copy()
        y[r < level / 2] = 1.0
        y[r > 1 - level / 2] = -1.0
    else:
        raise ValueError(f"Jenis gangguan tidak dikenal: {jenis}")
    return np.clip(y, -1.0, 1.0).astype(np.float32)

