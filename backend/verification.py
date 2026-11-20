"""Re-evaluate exported evidence before allowing the demonstration."""

import numpy as np

from backend.models import ARCHITECTURES, ORIGINS, ModelRegistry
from backend.preprocessing import normalize


def verify_bundle(registry: ModelRegistry, progress=None) -> dict:
    bundle = registry.bundle
    reports = []
    with np.load(bundle / "mnist_test.npz") as dataset:
        raw, labels = dataset["citra"], dataset["label"]
    with np.load(bundle / "golden.npz") as golden:
        if not np.array_equal(
            normalize(golden["mentah"], bundle).transpose(0, 3, 1, 2), golden["masukan"]
        ):
            raise ValueError("Prapemrosesan tidak identik dengan golden fixture.")
    for arch in ARCHITECTURES:
        folder = bundle if arch == "custom" else bundle / "banding_arsitektur"
        golden_name = "golden.npz" if arch == "custom" else "golden_banding.npz"
        predictions_name = "prediksi_uji.npz" if arch == "custom" else "prediksi_banding.npz"
        for origin in ORIGINS:
            suffix = origin if arch == "custom" else f"{arch}_{origin}"
            if progress:
                progress(f"Memeriksa {arch} · {origin} ({len(reports) + 1}/6)")
            with np.load(folder / golden_name) as golden:
                error = float(
                    np.abs(
                        registry.logits(arch, origin, golden["masukan"]) - golden[f"logit_{suffix}"]
                    ).max()
                )
                if not np.isfinite(error) or error >= 1e-4:
                    raise ValueError(f"Golden logit gagal: {arch}/{origin} ({error:g})")
            predicted = []
            for start in range(0, len(raw), 256):
                tensor = normalize(raw[start : start + 256], bundle).transpose(0, 3, 1, 2)
                predicted.append(registry.predict(arch, origin, tensor).argmax(1))
            predicted = np.concatenate(predicted)
            with np.load(folder / predictions_name) as expected:
                matched = int((predicted == expected[f"pred_{suffix}"]).sum())
                if not np.array_equal(expected["label"], labels) or matched != 10000:
                    raise ValueError(
                        f"Prediksi MNIST tidak cocok: {arch}/{origin} ({matched}/10000)"
                    )
            accuracy = float((predicted == labels).mean())
            if (
                not np.isfinite(registry.entries[arch, origin]["test_accuracy"])
                or abs(accuracy - registry.entries[arch, origin]["test_accuracy"]) > 1e-12
            ):
                raise ValueError(f"Akurasi tidak cocok: {arch}/{origin}")
            reports.append(
                {
                    "architecture": arch,
                    "origin": origin,
                    "predictions_matched": matched,
                    "golden_max_error": error,
                    "accuracy": accuracy,
                }
            )
    return {"verified": True, "models": reports}
