"""Run with uv run uvicorn backend.app:app --host 127.0.0.1 --port 8000."""

import base64
import binascii
from concurrent.futures import ThreadPoolExecutor
from contextlib import asynccontextmanager
from io import BytesIO
from pathlib import Path
from typing import Literal

from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from PIL import Image, UnidentifiedImageError
from pydantic import BaseModel, ConfigDict, Field, model_validator

from backend.models import ModelRegistry
from backend.preprocessing import LIMITS, prepare_canvas
from backend.service import InferenceService
from backend.verification import verify_bundle

ROOT = Path(__file__).resolve().parents[1]


class PredictionRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    source: Literal["canvas", "mnist"]
    image: str | None = Field(default=None, max_length=1_000_000)
    sample_index: int | None = Field(default=None, ge=0, le=9999)
    corruption: Literal["gaussian_noise", "gaussian_blur", "salt_pepper"] = "gaussian_noise"
    level: float = Field(default=0, ge=0, allow_inf_nan=False)

    @model_validator(mode="after")
    def validate_source(self):
        if self.level > LIMITS[self.corruption]:
            raise ValueError("Intensitas gangguan melebihi batas.")
        if self.source == "canvas" and not self.image:
            raise ValueError("Gambar kanvas diperlukan.")
        if self.source == "mnist" and self.sample_index is None:
            raise ValueError("Indeks sampel MNIST diperlukan.")
        return self


def decode_canvas(encoded: str):
    if not encoded.startswith("data:image/png;base64,"):
        raise ValueError("Gunakan gambar PNG dari kanvas.")
    try:
        binary = base64.b64decode(encoded.split(",", 1)[1], validate=True)
        with Image.open(BytesIO(binary)) as image:
            if image.format != "PNG" or not (
                1 <= image.width <= 1024 and 1 <= image.height <= 1024
            ):
                raise ValueError("Ukuran gambar tidak valid (maksimal 1024×1024).")
            image.load()
            return prepare_canvas(image)
    except (UnidentifiedImageError, binascii.Error, OSError, Image.DecompressionBombError) as exc:
        raise ValueError("Gambar PNG tidak dapat dibaca.") from exc


def create_app(bundle: Path = ROOT / "demo_export") -> FastAPI:
    def initialize(application):
        try:
            registry = ModelRegistry(bundle)

            def progress(message):
                application.state.status = {
                    "state": "verifying",
                    "message": message,
                    "models": registry.metadata(),
                }

            report = verify_bundle(registry, progress)
            application.state.service = InferenceService(registry)
            application.state.status = {
                "state": "ready",
                "message": "6 model terverifikasi · 60.000 prediksi cocok",
                "models": registry.metadata(),
                "verification": report,
            }
        except Exception as exc:  # noqa: BLE001 — surface any startup verification failure
            application.state.status = {
                "state": "failed",
                "message": f"Verifikasi gagal: {exc}",
                "models": {},
            }

    @asynccontextmanager
    async def lifespan(application):
        application.state.status = {
            "state": "verifying",
            "message": "Memuat dan memeriksa model…",
            "models": {},
        }
        executor = ThreadPoolExecutor(max_workers=1, thread_name_prefix="verification")
        application.state.ready = executor.submit(initialize, application)
        yield
        executor.shutdown(wait=True)

    application = FastAPI(title="CNN Lab — Demo Skripsi", lifespan=lifespan)

    @application.exception_handler(RequestValidationError)
    async def validation_error(_request: Request, exc: RequestValidationError):
        # Raw invalid inputs can contain NaN/Infinity or nonserializable exception context.
        # Return only readable locations/messages rather than echoing those inputs.
        messages = [
            f"{'.'.join(str(part) for part in error['loc'])}: {error['msg']}"
            for error in exc.errors()
        ]
        return JSONResponse(status_code=422, content={"detail": "; ".join(messages)})

    @application.middleware("http")
    async def limit_body(request: Request, call_next):
        if request.method == "POST":
            body = bytearray()
            async for chunk in request.stream():
                body.extend(chunk)
                if len(body) > 1_100_000:
                    return JSONResponse(
                        status_code=413, content={"detail": "Gambar terlalu besar."}
                    )
            request._body = bytes(body)
        return await call_next(request)

    def service() -> InferenceService:
        if application.state.status["state"] != "ready":
            raise HTTPException(status_code=503, detail=application.state.status["message"])
        return application.state.service

    @application.get("/api/status")
    def status():
        return application.state.status

    @application.get("/api/samples/{index}")
    def sample(index: int):
        try:
            return service().sample(index)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    @application.post("/api/predict")
    def predict(payload: PredictionRequest):
        inference = service()
        try:
            raw = (
                inference.images[payload.sample_index]
                if payload.source == "mnist"
                else decode_canvas(payload.image)
            )
            return inference.evaluate(raw, payload.corruption, payload.level)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    dist = ROOT / "dist"
    if dist.is_dir():
        application.mount("/assets", StaticFiles(directory=dist / "assets"), name="assets")

        @application.get("/")
        def frontend():
            return FileResponse(dist / "index.html")

    return application


app = create_app()
