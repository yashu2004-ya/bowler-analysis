import cv2
import numpy as np
import mediapipe as mp
from mediapipe.tasks import python
from mediapipe.tasks.python import vision
import os
import logging
from typing import Dict, List, Tuple, Optional, Any
from app.core.config import settings
from app.services.biomechanics import extract_frame_metrics

logger = logging.getLogger("paceguard.cv")

class PoseEstimator:
    def __init__(self):
        model_path = os.path.join(settings.BASE_DIR, "backend/app/models/pose_landmarker.task")
        if not os.path.exists(model_path):
            raise FileNotFoundError(f"Pose landmarker model not found at {model_path}")
        
        with open(model_path, "rb") as f:
            model_bytes = f.read()

        base_options = python.BaseOptions(model_asset_buffer=model_bytes)
        options = vision.PoseLandmarkerOptions(
            base_options=base_options,
            output_segmentation_masks=False,
            min_pose_detection_confidence=0.45,
            min_pose_presence_confidence=0.45,
            min_tracking_confidence=0.45
        )
        self.detector = vision.PoseLandmarker.create_from_options(options)

    def process_frame(self, frame_bgr: np.ndarray) -> Optional[List[Any]]:
        frame_rgb = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2RGB)
        mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=frame_rgb)
        detection_result = self.detector.detect(mp_image)
        if detection_result.pose_landmarks and len(detection_result.pose_landmarks) > 0:
            return detection_result.pose_landmarks[0]
        return None

POSE_CONNECTIONS = [
    (11, 12), # shoulders
    (11, 13), (13, 15), # left arm
    (12, 14), (14, 16), # right arm
    (11, 23), (12, 24), # trunk
    (23, 24), # hips
    (23, 25), (25, 27), (27, 29), (29, 31), # left leg
    (24, 26), (26, 28), (28, 30), (30, 32)  # right leg
]

def draw_skeleton(frame: np.ndarray, landmarks: List[Any], metrics: Dict[str, float]) -> np.ndarray:
    h, w, _ = frame.shape
    overlay = frame.copy()
    
    coords = {}
    for idx, lm in enumerate(landmarks):
        px = int(lm.x * w)
        py = int(lm.y * h)
        coords[idx] = (px, py)
        cv2.circle(overlay, (px, py), 5, (4, 120, 87), -1)
        cv2.circle(overlay, (px, py), 2, (255, 255, 255), -1)

    for start_idx, end_idx in POSE_CONNECTIONS:
        if start_idx in coords and end_idx in coords:
            pt1 = coords[start_idx]
            pt2 = coords[end_idx]
            cv2.line(overlay, pt1, pt2, (230, 245, 238), 3, cv2.LINE_AA)
            cv2.line(overlay, pt1, pt2, (4, 120, 87), 2, cv2.LINE_AA)

    if 25 in coords and 27 in coords:
        fk_pos = coords[25]
        knee_deg = metrics.get("front_knee_angle", 160)
        cv2.putText(overlay, f"Knee: {knee_deg:.0f}deg", (fk_pos[0] + 10, fk_pos[1] - 5),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.45, (6, 78, 59), 1, cv2.LINE_AA)

    cv2.addWeighted(overlay, 0.9, frame, 0.1, 0, frame)
    return frame
