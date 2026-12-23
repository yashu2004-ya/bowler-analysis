import numpy as np
from typing import Dict, List, Tuple, Optional

# MediaPipe landmark indices
# 11: left_shoulder, 12: right_shoulder
# 13: left_elbow, 14: right_elbow
# 15: left_wrist, 16: right_wrist
# 23: left_hip, 24: right_hip
# 25: left_knee, 26: right_knee
# 27: left_ankle, 28: right_ankle
# 29: left_heel, 30: right_heel
# 31: left_foot_index, 32: right_foot_index

def calculate_angle_3d(a: np.ndarray, b: np.ndarray, c: np.ndarray) -> float:
    """Calculates the angle at vertex b between vectors ba and bc in degrees."""
    ba = a - b
    bc = c - b
    norm_ba = np.linalg.norm(ba)
    norm_bc = np.linalg.norm(bc)
    if norm_ba == 0 or norm_bc == 0:
        return 0.0
    cosine_angle = np.dot(ba, bc) / (norm_ba * norm_bc)
    cosine_angle = np.clip(cosine_angle, -1.0, 1.0)
    angle = np.degrees(np.arccos(cosine_angle))
    return float(angle)

def calculate_trunk_lean(mid_hip: np.ndarray, mid_shoulder: np.ndarray) -> float:
    """Calculates lateral/forward trunk inclination angle relative to vertical axis (degrees)."""
    spine = mid_shoulder - mid_hip
    # Vertical reference vector: [0, -1, 0] in image coordinates (y points down)
    vertical = np.array([0.0, -1.0, 0.0])
    norm_spine = np.linalg.norm(spine[:2]) # 2D projection
    norm_vert = 1.0
    if norm_spine == 0:
        return 0.0
    cos_ang = np.dot(spine[:2], vertical[:2]) / norm_spine
    cos_ang = np.clip(cos_ang, -1.0, 1.0)
    angle = np.degrees(np.arccos(cos_ang))
    return float(angle)

def extract_frame_metrics(landmarks: Dict[int, Dict[str, float]], bowling_arm: str = "Right") -> Dict[str, float]:
    """
    Extracts key angles from a frame landmark dictionary.
    Keys are MediaPipe landmark indices. Each value has x, y, z, visibility.
    """
    metrics = {
        "front_knee_angle": 180.0,
        "back_knee_angle": 180.0,
        "bowling_elbow_angle": 180.0,
        "non_bowling_elbow_angle": 180.0,
        "trunk_lean_angle": 0.0,
        "shoulder_alignment_angle": 0.0,
        "ankle_landing_angle": 90.0
    }
    
    # Check landmark completeness
    required = [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28]
    if not all(idx in landmarks for idx in required):
        return metrics

    def pt(idx):
        return np.array([landmarks[idx]["x"], landmarks[idx]["y"], landmarks[idx]["z"]])

    is_right = bowling_arm.lower() == "right"
    # For a right-arm bowler, the lead/front foot at FFC is typically the Left leg, back leg is Right
    front_hip = pt(23) if is_right else pt(24)
    front_knee = pt(25) if is_right else pt(26)
    front_ankle = pt(27) if is_right else pt(28)
    
    back_hip = pt(24) if is_right else pt(23)
    back_knee = pt(26) if is_right else pt(25)
    back_ankle = pt(28) if is_right else pt(27)

    bowl_shoulder = pt(12) if is_right else pt(11)
    bowl_elbow = pt(14) if is_right else pt(13)
    bowl_wrist = pt(16) if is_right else pt(15)

    non_bowl_shoulder = pt(11) if is_right else pt(12)
    non_bowl_elbow = pt(13) if is_right else pt(14)
    non_bowl_wrist = pt(15) if is_right else pt(16)

    # Knee flexion: 180 = straight, <150 = flexed/bent
    metrics["front_knee_angle"] = round(calculate_angle_3d(front_hip, front_knee, front_ankle), 1)
    metrics["back_knee_angle"] = round(calculate_angle_3d(back_hip, back_knee, back_ankle), 1)

    # Bowling elbow angle: 180 = extended straight
    metrics["bowling_elbow_angle"] = round(calculate_angle_3d(bowl_shoulder, bowl_elbow, bowl_wrist), 1)
    metrics["non_bowling_elbow_angle"] = round(calculate_angle_3d(non_bowl_shoulder, non_bowl_elbow, non_bowl_wrist), 1)

    # Trunk lean
    mid_hip = (pt(23) + pt(24)) / 2.0
    mid_shoulder = (pt(11) + pt(12)) / 2.0
    metrics["trunk_lean_angle"] = round(calculate_trunk_lean(mid_hip, mid_shoulder), 1)

    # Shoulder counter-rotation / alignment
    sh_diff = pt(12) - pt(11)
    hip_diff = pt(24) - pt(23)
    metrics["shoulder_alignment_angle"] = round(calculate_angle_3d(pt(11), mid_shoulder, pt(23)), 1)
    
    return metrics
