"""Bounding-box image annotator producing base64 JPEG overlays without altering the original."""

import base64
import io
import os
from typing import List, Optional
from PIL import Image, ImageDraw, ImageFont

from app.ai.adapters.base import DetectionObject

PALETTE = [
    (220, 38, 38),   # Red
    (234, 88, 12),   # Orange
    (37, 99, 235),   # Blue
    (16, 185, 129),  # Emerald
    (139, 92, 246),  # Purple
    (217, 119, 6),   # Amber
    (6, 182, 212),   # Cyan
    (236, 72, 153),  # Pink
]


def draw_bounding_boxes_base64(
    image: Image.Image,
    detections: List[DetectionObject],
    output_path: Optional[str] = None,
) -> str:
    """Draw detections onto an RGB copy, optionally save to disk, and return base64 JPEG string."""
    annotated = image.copy().convert("RGB")
    draw = ImageDraw.Draw(annotated)

    try:
        font = ImageFont.load_default()
    except Exception:
        font = None

    for d in detections:
        color = PALETTE[d.class_id % len(PALETTE)]
        x1, y1, x2, y2 = d.bbox.x1, d.bbox.y1, d.bbox.x2, d.bbox.y2

        for offset in range(3):
            draw.rectangle([x1 - offset, y1 - offset, x2 + offset, y2 + offset], outline=color)

        label = f"{d.display_name} {int(d.confidence * 100)}%"
        if font:
            try:
                tb = draw.textbbox((x1, y1), label, font=font)
                tw, th = tb[2] - tb[0], tb[3] - tb[1]
            except Exception:
                tw, th = len(label) * 7, 12
        else:
            tw, th = len(label) * 7, 12

        chip_y1 = max(0.0, y1 - th - 6)
        draw.rectangle([x1, chip_y1, x1 + tw + 10, chip_y1 + th + 6], fill=color)
        draw.text((x1 + 5, chip_y1 + 3), label, fill=(255, 255, 255), font=font)

    if output_path:
        os.makedirs(os.path.dirname(output_path), exist_ok=True)
        annotated.save(output_path, format="JPEG", quality=90)

    buf = io.BytesIO()
    annotated.save(buf, format="JPEG", quality=88)
    return base64.b64encode(buf.getvalue()).decode("ascii")
