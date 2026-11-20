from pathlib import Path

import numpy as np
import pytest
from PIL import Image

from backend.preprocessing import corrupt, normalize, prepare_canvas

BUNDLE = Path("demo_export")


def test_golden_preprocessing_is_bit_identical():
    with np.load(BUNDLE / "golden.npz") as golden:
        actual = normalize(golden["mentah"]).transpose(0, 3, 1, 2)
        assert np.array_equal(actual, golden["masukan"])


def test_blank_canvas_is_rejected():
    with pytest.raises(ValueError, match="kosong"):
        prepare_canvas(Image.new("RGB", (280, 280), "white"))


def test_transparent_and_off_center_canvas_are_centered_without_wrap():
    image = Image.new("RGBA", (280, 280), (0, 0, 0, 0))
    for x in range(200, 220):
        for y in range(30, 180):
            image.putpixel((x, y), (0, 0, 0, 255))
    raw = prepare_canvas(image)
    assert raw.dtype == np.uint8
    assert raw.shape == (28, 28)
    yy, xx = np.indices(raw.shape)
    assert abs((raw * xx).sum() / raw.sum() - 14) <= 0.6
    assert abs((raw * yy).sum() / raw.sum() - 14) <= 0.6
    assert not raw[:, 0].any() and not raw[:, -1].any()


@pytest.mark.parametrize(
    "kind,level", [("gaussian_noise", 0.2), ("gaussian_blur", 1), ("salt_pepper", 0.1)]
)
def test_corruption_zero_identity_and_reproducibility(kind, level):
    x = normalize(np.zeros((1, 28, 28), dtype=np.uint8))
    assert np.array_equal(corrupt(x, kind, 0), x)
    assert np.array_equal(corrupt(x, kind, level), corrupt(x, kind, level))
    assert corrupt(x, kind, level).dtype == np.float32


@pytest.mark.parametrize(
    "kind,level",
    [
        ("gaussian_noise", 0.31),
        ("gaussian_blur", -1),
        ("salt_pepper", float("nan")),
        ("other", 0.1),
    ],
)
def test_invalid_corruption_rejected(kind, level):
    with pytest.raises(ValueError):
        corrupt(np.zeros((1, 32, 32, 1), dtype=np.float32), kind, level)
