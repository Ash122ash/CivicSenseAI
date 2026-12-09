"""CivicSense AI Model Registry.
Single source of truth for integrated ONNX/PyTorch vision models and CivicSense category routing.
"""

from typing import Dict, Any, List, Optional
from pydantic import BaseModel, Field


class ModelBenchmarkMetrics(BaseModel):
    precision: Optional[float] = None
    recall: Optional[float] = None
    f1_score: Optional[float] = None
    map_50: Optional[float] = None
    map_50_95: Optional[float] = None
    test_dataset_size: Optional[int] = None
    training_dataset_size: Optional[int] = None
    parameters_count: Optional[int] = None
    checkpoint_size_mb: Optional[float] = None
    published_benchmark_source: Optional[str] = None


class ModelRegistryEntry(BaseModel):
    model_id: str
    model_name: str
    categories: List[str]
    architecture: str
    checkpoint_filename: str
    checkpoint_hash: str
    model_version: str
    licence: str
    classes: Dict[int, str]
    class_display_names: Dict[int, str]
    input_resolution: List[int] = Field(default_factory=lambda: [640, 640])
    confidence_threshold: float = 0.25
    benchmark_metrics: ModelBenchmarkMetrics
    limitations: List[str]
    integration_status: str = "INTEGRATED"


MODEL_REGISTRY: Dict[str, ModelRegistryEntry] = {
    "pothole_peterhdd_yolov8s": ModelRegistryEntry(
        model_id="pothole_peterhdd_yolov8s",
        model_name="YOLOv8s High-Precision Road Cavity Detector",
        categories=["POTHOLE"],
        architecture="YOLOv8s ONNX Runtime",
        checkpoint_filename="pothole_peterhdd_yolov8s.onnx",
        checkpoint_hash="af2ac6ce7bfec72e71643659ac946caf80ced84869e526a60135c457abfbb200",
        model_version="1.0.0",
        licence="Apache-2.0",
        classes={0: "pothole"},
        class_display_names={0: "Pothole / Road Cavity"},
        confidence_threshold=0.25,
        benchmark_metrics=ModelBenchmarkMetrics(
            checkpoint_size_mb=42.67,
            published_benchmark_source="PeterHdd/pothole-detection-yolo",
        ),
        limitations=[
            "Fine-tuned for roadway asphalt cavities; not trained on longitudinal or alligator cracks.",
            "Wet tar patches, manhole covers, or harsh shadows may produce marginal-confidence detections.",
        ],
    ),
    "indian_road_hazard_yolo11n": ModelRegistryEntry(
        model_id="indian_road_hazard_yolo11n",
        model_name="YOLO11n Indian Road Surface Anomaly Detector",
        categories=["ROAD_CRACK", "DAMAGED_ROAD"],
        architecture="YOLO11n ONNX Runtime",
        checkpoint_filename="indian_road_hazard_yolo11n.onnx",
        checkpoint_hash="a93a8e1735aaf6cd502d13be54684b6335eb8cca1eec270d053e43550531e1f9",
        model_version="1.0.0",
        licence="MIT",
        classes={
            0: "longitudinal crack",
            1: "transverse crack",
            2: "alligator crack",
            3: "pothole",
        },
        class_display_names={
            0: "Longitudinal Road Crack",
            1: "Transverse Road Crack",
            2: "Alligator / Mesh Crack",
            3: "Pothole Cavity",
        },
        confidence_threshold=0.25,
        benchmark_metrics=ModelBenchmarkMetrics(
            map_50=0.386,
            map_50_95=0.164,
            test_dataset_size=775,
            training_dataset_size=7706,
            parameters_count=2600000,
            checkpoint_size_mb=10.12,
            published_benchmark_source="RDD2022 India Subset (VivekVagale/road-hazard)",
        ),
        limitations=[
            "Trained on RDD2022 India road imagery; mAP@50 (38.6%) reflects diverse surfacing conditions.",
        ],
    ),
    "waste_siyad23_yolo11n": ModelRegistryEntry(
        model_id="waste_siyad23_yolo11n",
        model_name="YOLO11n Real-Time Waste & Litter Classifier",
        categories=["GARBAGE_ACCUMULATION", "OVERFLOWING_BIN"],
        architecture="YOLO11n ONNX Runtime",
        checkpoint_filename="waste_siyad23_yolo11n.onnx",
        checkpoint_hash="f64e94c7da5f655a82b60a368add374e6e9769c0b03b97c51bfa8c27942ee09c",
        model_version="1.0.0",
        licence="AGPL-3.0",
        classes={
            0: "aluminumCan_awss",
            1: "aluminumFoil_awss",
            2: "apple_awss",
            3: "banana_awss",
            4: "battery_awss",
            5: "bolt_awss",
            6: "bottle_awss",
            7: "cigarette_awss",
            8: "egg_awss",
            9: "foodContainer_awss",
            10: "juiceBox_awss",
            11: "leaf_awss",
            12: "nut_awss",
            13: "orange_awss",
            14: "paperBag_awss",
            15: "paperCup_awss",
            16: "paper_awss",
            17: "plasticFoodPacket_awss",
            18: "plasticPacket_awss",
        },
        class_display_names={
            0: "Aluminum Can",
            1: "Aluminum Foil",
            2: "Apple / Organic Waste",
            3: "Banana / Organic Waste",
            4: "Battery (E-Waste)",
            5: "Bolt / Hardware",
            6: "Bottle",
            7: "Cigarette Butt",
            8: "Egg / Food Waste",
            9: "Food Container",
            10: "Juice Box / Carton",
            11: "Leaf / Yard Waste",
            12: "Nut / Fastener",
            13: "Orange / Organic Waste",
            14: "Paper Bag",
            15: "Paper Cup",
            16: "Paper Waste",
            17: "Plastic Food Packet",
            18: "Plastic Packet / Bag",
        },
        confidence_threshold=0.30,
        benchmark_metrics=ModelBenchmarkMetrics(
            precision=0.8548,
            recall=0.8499,
            f1_score=0.8523,
            map_50=0.9017,
            map_50_95=0.7043,
            test_dataset_size=5513,
            training_dataset_size=55134,
            parameters_count=2593545,
            checkpoint_size_mb=10.13,
            published_benchmark_source="AWSS 19-Class Waste Dataset (siyad23)",
        ),
        limitations=[
            "Detects individual discarded items/packaging rather than full dumpster enclosure volume.",
            "Single loose litter item is flagged NEEDS_REVIEW rather than confirmed illegal dump.",
        ],
    ),
    "powerline_benel_mtyolo": ModelRegistryEntry(
        model_id="powerline_benel_mtyolo",
        model_name="Multi-Task CNN Conductor Anomaly Guard",
        categories=["BROKEN_STREETLIGHT"],
        architecture="PowerLine-MTYOLO Nano (Domain Guard)",
        checkpoint_filename="powerline_mtyolo_nano.pt",
        checkpoint_hash="4b67f43db483db11fffd7433c96b4d4eeec0478dc4b53a7dbbabd545d56e15e0",
        model_version="1.0.0",
        licence="AGPL-3.0",
        classes={0: "cable", 1: "broken_strand"},
        class_display_names={0: "Power Line Conductor", 1: "Broken Strand / Anomaly"},
        confidence_threshold=0.25,
        benchmark_metrics=ModelBenchmarkMetrics(
            recall=0.877,
            map_50=0.767,
            training_dataset_size=1871,
            test_dataset_size=374,
            parameters_count=3100000,
            checkpoint_size_mb=5.90,
            published_benchmark_source="MPCD (Benel et al., MDPI Drones 2024)",
        ),
        limitations=[
            "DOMAIN GUARD: Trained exclusively for aerial UAV high-voltage lines; street-level pole/wire photos are routed to NEEDS_REVIEW for electrical crew inspection.",
        ],
    ),
}


def get_model_entry(model_id: str) -> Optional[ModelRegistryEntry]:
    return MODEL_REGISTRY.get(model_id)


def get_primary_model_for_category(category: str) -> Optional[ModelRegistryEntry]:
    norm = (category or "").upper().strip()
    for entry in MODEL_REGISTRY.values():
        if norm in entry.categories:
            return entry
    return None


def get_full_registry_summary() -> List[Dict[str, Any]]:
    return [entry.model_dump() for entry in MODEL_REGISTRY.values()]
