from app.ai.memory_guard import apply_thread_and_runtime_limits

apply_thread_and_runtime_limits()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.api.ml_router import router as ml_router

app = FastAPI(
    title=settings.PROJECT_NAME,
    version="2.0.0",
    description="Real ONNX Computer Vision & Multi-Factor Risk Inference Engine for CivicSense AI",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ml_router, prefix=settings.API_V1_PREFIX, tags=["ML Intelligence"])


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "mock_mode": False,
        "version": "2.0.0",
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app.main:app", host=settings.HOST, port=settings.PORT, reload=True)
