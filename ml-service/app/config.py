import os

class Settings:
    PROJECT_NAME: str = "CivicSense AI - ML Intelligence Service"
    API_V1_PREFIX: str = "/api/v1/ml"
    MOCK_ML: bool = os.getenv("MOCK_ML", "true").lower() in ("true", "1", "yes")
    YOLO_MODEL_PATH: str = os.getenv("YOLO_MODEL_PATH", "models/civicsense_yolov8.pt")
    HOST: str = os.getenv("HOST", "0.0.0.0")
    PORT: int = int(os.getenv("PORT", "8000"))

settings = Settings()
