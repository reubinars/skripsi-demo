"""Manifest-driven ONNX sessions and model-origin metadata."""

import hashlib
import json
from pathlib import Path

import numpy as np
import onnxruntime as ort

ARCHITECTURES = ("lenet5", "custom", "resnet8")
ORIGINS = ("pytorch", "tensorflow")
NAMES = {"lenet5": "LeNet-5", "custom": "Custom CNN V0", "resnet8": "ResNet-8"}


class ModelRegistry:
    def __init__(self, bundle: Path):
        self.bundle = bundle
        self.entries = {}
        self.sessions = {}
        custom = json.loads((bundle / "manifest.json").read_text())
        others = json.loads((bundle / "banding_arsitektur/manifest_banding.json").read_text())
        for arch in ARCHITECTURES:
            manifest = custom if arch == "custom" else others
            folder = bundle if arch == "custom" else bundle / "banding_arsitektur"
            entries = custom["model"] if arch == "custom" else others["model"][arch]
            for origin in ORIGINS:
                entry = entries[origin]
                path = folder / entry["berkas"]
                if not path.is_file():
                    raise ValueError(f"Model hilang atau tidak tersedia: {path.name}")
                if hashlib.sha256(path.read_bytes()).hexdigest() != entry["sha256"]:
                    raise ValueError(f"SHA-256 tidak cocok: {path.name}")
                self.entries[arch, origin] = {
                    "architecture": arch,
                    "name": NAMES[arch],
                    "origin": origin,
                    "seed": custom["seed"] if arch == "custom" else others["seed"][arch],
                    "parameters": manifest["parameter"]
                    if arch == "custom"
                    else manifest["parameter"][arch],
                    "test_accuracy": entry["akurasi_uji"],
                    "accuracy_note": entry.get("catatan_akurasi"),
                    "sha256": entry["sha256"],
                }
                options = ort.SessionOptions()
                options.intra_op_num_threads = 2
                options.inter_op_num_threads = 1
                self.sessions[arch, origin] = ort.InferenceSession(
                    str(path), sess_options=options, providers=["CPUExecutionProvider"]
                )

    def logits(self, architecture: str, origin: str, tensor: np.ndarray) -> np.ndarray:
        session = self.sessions[architecture, origin]
        return session.run(["logits"], {"input": np.ascontiguousarray(tensor, dtype=np.float32)})[0]

    def predict(self, architecture: str, origin: str, tensor: np.ndarray) -> np.ndarray:
        logits = self.logits(architecture, origin, tensor)
        exp = np.exp(logits - logits.max(axis=1, keepdims=True))
        return exp / exp.sum(axis=1, keepdims=True)

    def metadata(self):
        return {
            origin: [self.entries[arch, origin] for arch in ARCHITECTURES] for origin in ORIGINS
        }
