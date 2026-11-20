import base64
from io import BytesIO
from pathlib import Path

import numpy as np
import pytest
from fastapi.testclient import TestClient
from PIL import Image, ImageDraw

from backend.app import create_app


def canvas_url():
    image = Image.new("RGB", (280, 280), "white")
    ImageDraw.Draw(image).line([(80, 65), (205, 65), (125, 225)], fill="black", width=18)
    buf = BytesIO()
    image.save(buf, format="PNG")
    return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode()


@pytest.fixture(scope="module")
def client():
    app = create_app(Path("demo_export"))
    with TestClient(app, raise_server_exceptions=False) as client:
        app.state.ready.result(timeout=120)
        yield client


def test_status_and_sample_metadata(client):
    status = client.get("/api/status").json()
    assert status["state"] == "ready"
    assert len(status["models"]["pytorch"]) == 3
    assert status["models"]["tensorflow"][0]["test_accuracy"] == 0.9851
    assert status["models"]["tensorflow"][0]["accuracy_note"]
    sample = client.get("/api/samples/0").json()
    assert sample["label"] == 7
    assert sample["image"].startswith("data:image/png;base64,")


def test_shared_model_input_and_zero_corruption(client, monkeypatch):
    service = client.app.state.service
    seen = []
    original = service.registry.predict

    def record(arch, origin, tensor):
        seen.append(tensor.copy())
        return original(arch, origin, tensor)

    monkeypatch.setattr(service.registry, "predict", record)
    response = client.post(
        "/api/predict",
        json={
            "source": "canvas",
            "image": canvas_url(),
            "corruption": "gaussian_noise",
            "level": 0,
        },
    )
    assert response.status_code == 200
    result = response.json()
    assert len(result["models"]) == 6
    assert {(model["architecture"], model["origin"]) for model in result["models"]} == {
        (arch, origin)
        for arch in ("lenet5", "custom", "resnet8")
        for origin in ("pytorch", "tensorflow")
    }
    assert len(seen) == 6
    assert result["clean_preview"] == result["corrupted_preview"]
    assert all(np.array_equal(seen[0], x) for x in seen)
    for model in result["models"]:
        assert len(model["probabilities"]) == 10
        assert sum(model["probabilities"]) == pytest.approx(1, abs=1e-6)
        assert model["probabilities"] == model["clean_probabilities"]


def test_noise_is_shared_and_deterministic(client, monkeypatch):
    registry = client.app.state.service.registry
    original = registry.predict
    seen = []

    def record(arch, origin, tensor):
        seen.append((arch, origin, tensor.copy()))
        return original(arch, origin, tensor)

    monkeypatch.setattr(registry, "predict", record)
    payload = {
        "source": "mnist",
        "sample_index": 0,
        "corruption": "salt_pepper",
        "level": 0.2,
    }
    first = client.post("/api/predict", json=payload).json()
    second = client.post("/api/predict", json=payload).json()
    assert {(m["architecture"], m["origin"]) for m in first["models"]} == {
        (arch, origin)
        for arch in ("lenet5", "custom", "resnet8")
        for origin in ("pytorch", "tensorflow")
    }
    assert (
        len(seen) == 18
    )  # Six clean + six corrupted, then six corrupted with cached clean baseline.
    assert all(np.array_equal(seen[0][2], entry[2]) for entry in seen[:6])
    assert all(np.array_equal(seen[-1][2], entry[2]) for entry in seen[-6:])
    assert not np.array_equal(seen[0][2], seen[-1][2])
    assert first["corrupted_preview"] == second["corrupted_preview"]
    assert first["corrupted_preview"] != first["clean_preview"]
    assert [m["probabilities"] for m in first["models"]] == [
        m["probabilities"] for m in second["models"]
    ]


@pytest.mark.parametrize(
    "change",
    [
        {"origin": "unknown"},
        {"corruption": "other"},
        {"level": -0.1},
        {"level": 0.31},
        {"image": "invalid"},
        {"image": "data:image/png;base64,AAAA"},
        {"source": "mnist", "sample_index": -1},
        {"source": "mnist", "sample_index": 10000},
        {"source": "mnist", "sample_index": None},
        {"image": "x" * 1_100_000},
    ],
)
def test_bad_requests_rejected(client, change):
    payload = {
        "source": "canvas",
        "image": canvas_url(),
        "corruption": "gaussian_noise",
        "level": 0,
    }
    payload.update(change)
    assert client.post("/api/predict", json=payload).status_code in (400, 413, 422)


def test_blank_canvas_rejected(client):
    buf = BytesIO()
    Image.new("RGB", (280, 280), "white").save(buf, format="PNG")
    payload = {
        "source": "canvas",
        "image": "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode(),
    }
    assert client.post("/api/predict", json=payload).status_code == 400


def test_failed_verification_blocks_inference(tmp_path):
    app = create_app(tmp_path)
    with TestClient(app, raise_server_exceptions=False) as client:
        app.state.ready.result(timeout=10)
        assert client.get("/api/status").json()["state"] == "failed"
        assert (
            client.post("/api/predict", json={"source": "mnist", "sample_index": 0}).status_code
            == 503
        )


@pytest.mark.parametrize("level", ["NaN", "Infinity", "-Infinity"])
def test_nonfinite_json_level_returns_readable_validation_error(client, level):
    response = client.post(
        "/api/predict",
        content='{"source":"mnist","sample_index":0,"level":' + level + "}",
        headers={"Content-Type": "application/json"},
    )
    assert response.status_code == 422
    assert isinstance(response.json()["detail"], str)


def test_missing_reference_is_reported_as_failed_verification(tmp_path):
    import shutil

    shutil.copytree("demo_export", tmp_path / "bundle")
    (tmp_path / "bundle/preprocess_ref.py").unlink()
    app = create_app(tmp_path / "bundle")
    with TestClient(app) as isolated:
        app.state.ready.result(timeout=120)
        assert isolated.get("/api/status").json()["state"] == "failed"
        assert (
            isolated.post("/api/predict", json={"source": "mnist", "sample_index": 0}).status_code
            == 503
        )
