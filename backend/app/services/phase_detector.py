import numpy as np
import pandas as pd
from typing import Dict, List, Optional, Any, Tuple
import logging

logger = logging.getLogger("paceguard.phase_detector")

def get_bowling_landmarks(bowling_arm: str = "Right") -> Dict[str, Any]:
    """
    Returns landmark prefix mapping according to bowling arm.
    Right-arm bowler: lead front foot = left (opposite), back foot = right (same side), bowling arm = right.
    Left-arm bowler: lead front foot = right (opposite), back foot = left (same side), bowling arm = left.
    """
    is_right = bowling_arm.strip().capitalize() == "Right" if bowling_arm else True
    if is_right:
        return {
            "wrist_idx": 16, # right wrist
            "elbow_idx": 14, # right elbow
            "shoulder_idx": 12, # right shoulder
            "front_hip_idx": 23, # left hip
            "front_knee_idx": 25, # left knee
            "front_ankle_idx": 27, # left ankle
            "back_hip_idx": 24, # right hip
            "back_knee_idx": 26, # right knee
            "back_ankle_idx": 28, # right ankle
        }
    else:
        return {
            "wrist_idx": 15, # left wrist
            "elbow_idx": 13, # left elbow
            "shoulder_idx": 11, # left shoulder
            "front_hip_idx": 24, # right hip
            "front_knee_idx": 26, # right knee
            "front_ankle_idx": 28, # right ankle
            "back_hip_idx": 23, # left hip
            "back_knee_idx": 25, # left knee
            "back_ankle_idx": 27, # left ankle
        }

def detect_bowling_phases(
    frames_metrics: List[Dict[str, float]],
    fps: float,
    total_frames: int,
    raw_landmarks_per_frame: Optional[List[Dict[int, Dict[str, float]]]] = None,
    bowling_arm: str = "Right"
) -> Dict[str, Optional[int]]:
    """
    Detects 5 key cricket bowling phases from movement kinematics:
    1. Run-up (start to pre-delivery stride)
    2. Back Foot Contact (BFC): rear foot plants, trunk hyperextension begins
    3. Front Foot Contact (FFC): lead foot plants, rapid knee deceleration
    4. Ball Release: maximal bowling hand elevation and arm extension
    5. Follow-through: deceleration and rotational recovery
    """
    n = total_frames if total_frames > 0 else len(frames_metrics)

    if n < 10:
        return {
            "run_up_start": 0,
            "back_foot_contact": max(0, n // 4),
            "front_foot_contact": max(1, n // 2),
            "ball_release": min(n - 2, int(n * 0.65)),
            "follow_through": n - 1
        }

    # If raw landmarks are provided, run robust kinematic tracking
    if raw_landmarks_per_frame and len(raw_landmarks_per_frame) == n:
        lm = get_bowling_landmarks(bowling_arm)
        wrist_y_rel = []
        front_ankle_y = []
        back_ankle_y = []
        has_landmarks = []

        for f_idx in range(n):
            lms = raw_landmarks_per_frame[f_idx]
            if lms and lm["wrist_idx"] in lms and lm["front_hip_idx"] in lms and lm["back_hip_idx"] in lms:
                has_landmarks.append(True)
                w_y = lms[lm["wrist_idx"]]["y"]
                hip_y = (lms[lm["front_hip_idx"]]["y"] + lms[lm["back_hip_idx"]]["y"]) / 2.0
                wrist_y_rel.append(w_y - hip_y)
                front_ankle_y.append(lms.get(lm["front_ankle_idx"], {}).get("y", 0.0))
                back_ankle_y.append(lms.get(lm["back_ankle_idx"], {}).get("y", 0.0))
            else:
                has_landmarks.append(False)
                wrist_y_rel.append(0.0)
                front_ankle_y.append(0.0)
                back_ankle_y.append(0.0)

        wrist_y_rel = np.array(wrist_y_rel)
        front_ankle_y = np.array(front_ankle_y)
        back_ankle_y = np.array(back_ankle_y)

        valid_count = sum(has_landmarks)
        if valid_count >= 5:
            # 1. Search for ball release (wrist highest overhead / minimum y_rel) in delivery window
            start_search = int(n * 0.25)
            end_search = max(start_search + 5, int(n * 0.98))
            search_indices = np.arange(start_search, end_search)

            delivery_window_wrist = wrist_y_rel[start_search:end_search]
            min_wrist_idx_rel = np.argmin(delivery_window_wrist)
            release_frame = int(search_indices[min_wrist_idx_rel])
            release_val = delivery_window_wrist[min_wrist_idx_rel]

            if release_val >= 0.0:
                # Fallback if wrist never reached above hip
                release_frame = min(n - 2, max(4, int(n * 0.70)))

            # 2. Search for Front-Foot Contact (FFC) before release
            # Typically 0.06s to 0.75s before release
            min_ffc_frames_before = max(2, int(fps * 0.06))
            max_ffc_frames_before = max(min_ffc_frames_before + 3, int(fps * 0.75))

            ffc_start = max(1, release_frame - max_ffc_frames_before)
            ffc_end = max(ffc_start + 1, release_frame - min_ffc_frames_before)

            if ffc_end > ffc_start and np.any(front_ankle_y[ffc_start:ffc_end] > 0):
                ffc_cand_rel = np.argmax(front_ankle_y[ffc_start:ffc_end])
                ffc_frame = int(ffc_start + ffc_cand_rel)
            else:
                ffc_frame = max(1, release_frame - max(2, int(fps * 0.14)))

            # 3. Search for Back-Foot Contact (BFC) before FFC
            # Typically 0.08s to 0.65s before FFC
            min_bfc_frames_before = max(2, int(fps * 0.08))
            max_bfc_frames_before = max(min_bfc_frames_before + 3, int(fps * 0.65))

            bfc_start = max(0, ffc_frame - max_bfc_frames_before)
            bfc_end = max(bfc_start + 1, ffc_frame - min_bfc_frames_before)

            if bfc_end > bfc_start and np.any(back_ankle_y[bfc_start:bfc_end] > 0):
                bfc_cand_rel = np.argmax(back_ankle_y[bfc_start:bfc_end])
                bfc_frame = int(bfc_start + bfc_cand_rel)
            else:
                bfc_frame = max(0, ffc_frame - max(3, int(fps * 0.22)))

            # Enforce strict chronological bounds: 0 <= BFC < FFC < Release < total_frames
            if bfc_frame >= ffc_frame:
                bfc_frame = max(0, ffc_frame - 2)
            if ffc_frame >= release_frame:
                ffc_frame = max(bfc_frame + 1, release_frame - 2)

            ft_offset = max(4, int(fps * 0.40))
            follow_through_frame = min(n - 1, release_frame + ft_offset)

            return {
                "run_up_start": 0,
                "back_foot_contact": int(bfc_frame),
                "front_foot_contact": int(ffc_frame),
                "ball_release": int(release_frame),
                "follow_through": int(follow_through_frame)
            }

    # Fallback heuristic if raw landmarks not available
    knee_angles = [m.get("front_knee_angle", 160.0) for m in frames_metrics]
    start_win = int(n * 0.25)
    end_win = int(n * 0.85)
    window_knees = knee_angles[start_win:end_win]

    if len(window_knees) > 5:
        min_idx_relative = int(np.argmin(window_knees))
        ffc_cand = start_win + min_idx_relative
    else:
        ffc_cand = int(n * 0.55)

    ffc = max(4, min(n - 6, ffc_cand))
    stride_offset = max(3, int(fps * 0.2))
    bfc = max(0, ffc - stride_offset)
    rel_offset = max(2, int(fps * 0.12))
    release = min(n - 2, ffc + rel_offset)
    follow_through = min(n - 1, release + int(fps * 0.4))

    return {
        "run_up_start": 0,
        "back_foot_contact": int(bfc),
        "front_foot_contact": int(ffc),
        "ball_release": int(release),
        "follow_through": int(follow_through)
    }
