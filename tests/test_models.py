from pathlib import Path

import numpy as np
import pytest
from PIL import Image

from backend.models import ModelRegistry
from backend.preprocessing import normalize, prepare_canvas
from backend.verification import verify_bundle


@pytest.fixture(scope="module")
def registry():
    return ModelRegistry(Path("demo_export"))


def test_all_six_models_match_exported_evidence(registry):
    report = verify_bundle(registry)
    assert report["verified"] is True
    assert len(report["models"]) == 6
    assert all(m["predictions_matched"] == 10000 for m in report["models"])
    assert all(m["golden_max_error"] < 1e-4 for m in report["models"])


def test_probabilities_are_normalized(registry):
    x = np.zeros((1, 1, 32, 32), dtype=np.float32)
    for arch in ("lenet5", "custom", "resnet8"):
        p = registry.predict(arch, "pytorch", x)
        assert p.shape == (1, 10)
        assert p.sum() == pytest.approx(1, abs=1e-6)
        assert np.isfinite(p).all()


def test_missing_and_tampered_models_rejected(tmp_path):
    import shutil

    shutil.copytree("demo_export", tmp_path / "bundle")
    model = tmp_path / "bundle/model_pytorch.onnx"
    model.write_bytes(b"bad model")
    with pytest.raises(ValueError, match="SHA-256"):
        ModelRegistry(tmp_path / "bundle")
    model.unlink()
    with pytest.raises(ValueError, match="không|tidak|hilang"):
        ModelRegistry(tmp_path / "bundle")


def test_transformed_mnist_canvas_accuracy(registry):
    with np.load("demo_export/mnist_test.npz") as data:
        images, labels = data["citra"][:100], data["label"][:100]
    processed = []
    rng = np.random.default_rng(42)
    for raw in images:
        # Crop real foreground before random placement to avoid clipping the digit.
        yy, xx = np.where(raw > 30)
        glyph = Image.fromarray(255 - raw[yy.min() : yy.max() + 1, xx.min() : xx.max() + 1])
        glyph = glyph.resize((glyph.width * 8, glyph.height * 8), Image.Resampling.NEAREST)
        canvas = Image.new("L", (280, 280), 255)
        canvas.paste(
            glyph,
            (int(rng.integers(0, 281 - glyph.width)), int(rng.integers(0, 281 - glyph.height))),
        )
        processed.append(prepare_canvas(canvas))
    x = normalize(np.stack(processed)).transpose(0, 3, 1, 2)
    predictions = registry.predict("custom", "pytorch", x).argmax(1)
    assert (predictions == labels).mean() >= 0.98


@pytest.mark.parametrize("invalid", [np.nan, np.inf])
def test_nonfinite_golden_evidence_fails_verification(tmp_path, invalid):
    import shutil

    shutil.copytree("demo_export", tmp_path / "bundle")
    golden_path = tmp_path / "bundle/banding_arsitektur/golden_banding.npz"
    with np.load(golden_path) as data:
        arrays = {key: data[key] for key in data.files}
    arrays["logit_lenet5_pytorch"][0, 0] = invalid
    np.savez(golden_path, **arrays)
    with pytest.raises(ValueError, match="Golden logit"):
        verify_bundle(ModelRegistry(tmp_path / "bundle"))
