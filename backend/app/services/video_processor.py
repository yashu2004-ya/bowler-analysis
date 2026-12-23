import os
import json
import cv2
import uuid
import time
import logging
from typing import Dict, Any, List, Optional
from app.core.config import settings
from app.services.pose_estimator import PoseEstimator, draw_skeleton
from app.services.biomechanics import extract_frame_metrics
from app.services.phase_detector import detect_bowling_phases
from app.services.risk_engine import evaluate_risk
from app.services.ai_service import generate_ai_recommendations

logger = logging.getLogger("paceguard.video")

def get_browser_compatible_videowriter(output_path: str, fps: float, width: int, height: int):
    """
    Initializes an OpenCV VideoWriter producing browser-compatible H.264 MP4.
    Tries MSMF with H264 on Windows first, then falling back to avc1 or mp4v.
    """
    backends = []
    if hasattr(cv2, "CAP_MSMF"):
        backends.append((cv2.CAP_MSMF, "H264"))
        backends.append((cv2.CAP_MSMF, "avc1"))
        backends.append((cv2.CAP_MSMF, "mp4v"))
    backends.append((cv2.CAP_ANY, "H264"))
    backends.append((cv2.CAP_ANY, "avc1"))
    backends.append((cv2.CAP_ANY, "mp4v"))

    for backend, codec in backends:
        fourcc = cv2.VideoWriter_fourcc(*codec)
        writer = cv2.VideoWriter(output_path, backend, fourcc, fps, (width, height))
        if writer.isOpened():
            logger.info(f"VideoWriter successfully initialized with backend={backend}, codec={codec}")
            return writer, codec

    # Final fallback
    fourcc = cv2.VideoWriter_fourcc(*'mp4v')
    return cv2.VideoWriter(output_path, fourcc, fps, (width, height)), "mp4v"

def process_bowling_video(
    video_path: str,
    analysis_id: str,
    bowler_name: str = "Bowler",
    age: int = None,
    bowling_arm: str = "Right",
    camera_angle: str = "Side View"
) -> Dict[str, Any]:
    """
    Executes the full computer vision analysis pipeline:
    1. Extract and process every frame without skipping or truncating
    2. Run MediaPipe Pose estimation on each decoded frame
    3. Calculate kinematic metrics and joint angles per frame
    4. Render overlay skeleton and key metric annotations
    5. Encode browser-compatible H.264 overlay video
    6. Detect bowling phases via kinematic wrist overhead & foot plant signals
    7. Run transparent sports science risk screening engine
    8. Generate key phase evidence frame snapshots
    9. Compile detailed diagnostic telemetry
    """
    start_time = time.time()
    input_file_size = os.path.getsize(video_path) if os.path.exists(video_path) else 0

    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        raise ValueError(f"Could not open video file at {video_path}")

    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    reported_total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))

    estimator = PoseEstimator()

    # Output paths
    processed_filename = f"processed_{analysis_id}.mp4"
    processed_filepath = os.path.join(settings.OUTPUTS_DIR, processed_filename)

    out_writer, used_codec = get_browser_compatible_videowriter(processed_filepath, fps, width, height)

    all_frame_metrics: List[Dict[str, float]] = []
    all_raw_landmarks: List[Dict[int, Dict[str, float]]] = []
    saved_frames: Dict[int, Any] = {} # frame_idx -> bgr frame
    detected_pose_count = 0
    decoded_frame_count = 0
    landmark_visibility_sum = 0.0
    landmark_visibility_count = 0

    frame_idx = 0
    while True:
        ret, frame = cap.read()
        if not ret:
            break

        decoded_frame_count += 1
        landmarks = estimator.process_frame(frame)
        
        # Convert landmarks to dict if detected
        lm_dict = {}
        if landmarks:
            detected_pose_count += 1
            for idx, lm in enumerate(landmarks):
                vis = getattr(lm, "visibility", 1.0)
                if vis is not None:
                    landmark_visibility_sum += vis
                    landmark_visibility_count += 1
                lm_dict[idx] = {
                    "x": lm.x,
                    "y": lm.y,
                    "z": getattr(lm, "z", 0.0),
                    "visibility": vis if vis is not None else 1.0
                }

        all_raw_landmarks.append(lm_dict)

        metrics = extract_frame_metrics(lm_dict, bowling_arm=bowling_arm)
        all_frame_metrics.append(metrics)

        # Draw skeleton on frame if detected
        if landmarks:
            processed_frame = draw_skeleton(frame.copy(), landmarks, metrics)
        else:
            processed_frame = frame.copy()

        out_writer.write(processed_frame)

        # Always retain frames in memory/disk lookup for key phase snapshots
        saved_frames[frame_idx] = processed_frame
        frame_idx += 1

    cap.release()
    out_writer.release()

    actual_total_frames = decoded_frame_count if decoded_frame_count > 0 else max(1, reported_total_frames)
    actual_duration_sec = round(actual_total_frames / fps, 2)
    output_file_size = os.path.getsize(processed_filepath) if os.path.exists(processed_filepath) else 0

    # 1. Pose Detection Coverage: actual frames with valid pose / total decoded frames
    coverage_pct = round((detected_pose_count / max(1, actual_total_frames)) * 100.0, 1)

    # 2. Tracking Confidence: calculated from actual landmark visibility scores
    if landmark_visibility_count > 0:
        avg_visibility = landmark_visibility_sum / landmark_visibility_count
        confidence_pct = round(avg_visibility * 100.0, 1)
    else:
        confidence_pct = 0.0

    # 3. Detect bowling phases kinematically
    phases = detect_bowling_phases(
        frames_metrics=all_frame_metrics,
        fps=fps,
        total_frames=actual_total_frames,
        raw_landmarks_per_frame=all_raw_landmarks,
        bowling_arm=bowling_arm
    )

    # Compile timeseries angles
    timeseries: Dict[str, List[float]] = {
        "front_knee_angle": [m["front_knee_angle"] for m in all_frame_metrics],
        "back_knee_angle": [m["back_knee_angle"] for m in all_frame_metrics],
        "bowling_elbow_angle": [m["bowling_elbow_angle"] for m in all_frame_metrics],
        "trunk_lean_angle": [m["trunk_lean_angle"] for m in all_frame_metrics],
        "shoulder_alignment_angle": [m["shoulder_alignment_angle"] for m in all_frame_metrics]
    }

    # Evaluate movement screening risk
    risk_res = evaluate_risk(phases, timeseries, bowling_arm=bowling_arm, camera_angle=camera_angle)

    # Save annotated snapshot images for evidence
    annotated_frames_urls = {}
    phase_frame_map = {
        "back_foot_contact": phases.get("back_foot_contact", 0),
        "front_foot_contact": phases.get("front_foot_contact", actual_total_frames // 2),
        "ball_release": phases.get("ball_release", int(actual_total_frames * 0.7)),
        "follow_through": phases.get("follow_through", actual_total_frames - 1)
    }

    for phase_name, f_idx in phase_frame_map.items():
        if f_idx is not None and f_idx in saved_frames:
            snap_filename = f"{analysis_id}_{phase_name}.jpg"
            snap_path = os.path.join(settings.OUTPUTS_DIR, snap_filename)
            cv2.imwrite(snap_path, saved_frames[f_idx])
            annotated_frames_urls[phase_name] = f"/api/v1/outputs/{snap_filename}"

    # Generate first frame thumbnail
    thumb_filename = f"thumb_{analysis_id}.jpg"
    thumb_path = os.path.join(settings.OUTPUTS_DIR, thumb_filename)
    if 0 in saved_frames:
        cv2.imwrite(thumb_path, saved_frames[0])
    thumbnail_url = f"/api/v1/outputs/{thumb_filename}"

    processing_time_sec = round(time.time() - start_time, 2)

    # Compile comprehensive diagnostic telemetry
    diagnostics = {
        "analysis_id": analysis_id,
        "filename": os.path.basename(video_path),
        "input_file_size_bytes": input_file_size,
        "input_duration_sec": actual_duration_sec,
        "input_fps": fps,
        "reported_total_frames": reported_total_frames,
        "actual_decoded_frames": actual_total_frames,
        "processed_frames": actual_total_frames,
        "valid_pose_frames": detected_pose_count,
        "failed_pose_frames": actual_total_frames - detected_pose_count,
        "pose_coverage_pct": coverage_pct,
        "tracking_confidence_pct": confidence_pct,
        "automatically_detected_phases": phases,
        "output_overlay_video_path": processed_filepath,
        "output_video_file_size_bytes": output_file_size,
        "output_video_duration_sec": actual_duration_sec,
        "output_video_codec": used_codec,
        "output_video_fps": fps,
        "processing_time_sec": processing_time_sec,
        "processing_status": "completed",
        "errors_encountered": None
    }
    logger.info(f"Video analysis diagnostics for {analysis_id}: {diagnostics}")

    analysis_data = {
        "analysis_id": analysis_id,
        "bowler_name": bowler_name,
        "age": age,
        "bowling_arm": bowling_arm,
        "camera_angle": camera_angle,
        "created_at": "Today",
        "status": "completed",
        "progress": 100,
        "original_video_url": f"/api/v1/uploads/{os.path.basename(video_path)}",
        "processed_video_url": f"/api/v1/outputs/{processed_filename}",
        "thumbnail_url": thumbnail_url,
        "fps": fps,
        "total_frames": actual_total_frames,
        "duration_sec": actual_duration_sec,
        "phases": phases,
        "auto_phases": dict(phases),
        "events_confirmed": False,
        "pose_detection_coverage_pct": coverage_pct,
        "confidence_score_pct": confidence_pct,
        "joint_angles_timeseries": timeseries,
        "key_measurements": [m.dict() for m in risk_res["key_measurements"]],
        "overall_screening_score": risk_res["overall_score"],
        "overall_concern_level": risk_res["overall_concern_level"],
        "risk_indicators": [i.dict() for i in risk_res["indicators"]],
        "annotated_frames": annotated_frames_urls,
        "diagnostics": diagnostics
    }

    # Save compact per-frame landmarks for Risk Detection zoom & tracking
    _save_landmarks_file(analysis_id, fps, actual_total_frames, all_raw_landmarks)

    # Generate AI / Fallback recommendations
    ai_recs = generate_ai_recommendations(analysis_data)
    analysis_data["ai_recommendations"] = ai_recs.dict()
    analysis_data["pdf_report_url"] = f"/api/v1/reports/{analysis_id}.pdf"

    return analysis_data

def get_frame_image_bytes(analysis_data: Dict[str, Any], frame_idx: int) -> Optional[bytes]:
    """
    Extracts a specific frame (with skeleton overlay if available) as JPEG bytes.
    Looks first in the processed video, falls back to original video.
    """
    processed_url = analysis_data.get("processed_video_url", "")
    processed_filename = os.path.basename(processed_url) if processed_url else ""
    processed_path = os.path.join(settings.OUTPUTS_DIR, processed_filename)

    target_video_path = processed_path if os.path.exists(processed_path) else None
    
    if not target_video_path:
        orig_url = analysis_data.get("original_video_url", "")
        orig_filename = os.path.basename(orig_url) if orig_url else ""
        orig_path = os.path.join(settings.UPLOADS_DIR, orig_filename)
        if os.path.exists(orig_path):
            target_video_path = orig_path

    if not target_video_path or not os.path.exists(target_video_path):
        return None

    cap = cv2.VideoCapture(target_video_path)
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    clamped_frame = max(0, min(total_frames - 1, frame_idx))
    cap.set(cv2.CAP_PROP_POS_FRAMES, clamped_frame)
    ret, frame = cap.read()
    cap.release()

    if not ret or frame is None:
        return None

    # If extracting from raw original video without overlay, draw skeleton if estimator works
    if target_video_path != processed_path:
        try:
            est = PoseEstimator()
            landmarks = est.estimate(frame)
            if landmarks:
                frame = draw_skeleton(frame, landmarks)
        except Exception:
            pass

    ret, buffer = cv2.imencode('.jpg', frame, [int(cv2.IMWRITE_JPEG_QUALITY), 85])
    if not ret:
        return None
    return buffer.tobytes()

def recalculate_analysis_with_phases(
    analysis_data: Dict[str, Any],
    new_phases: Dict[str, Any]
) -> Dict[str, Any]:
    """
    Recalculates risk indicators, key measurements, AI recommendations, and evidence frames
    based on confirmed/updated bowling phase markers.
    """
    analysis_id = analysis_data["analysis_id"]
    bowling_arm = analysis_data.get("bowling_arm", "Right")
    camera_angle = analysis_data.get("camera_angle", "Side View")
    timeseries = analysis_data.get("joint_angles_timeseries", {})

    # Update phases
    updated_phases = dict(analysis_data.get("phases", {}))
    for k, v in new_phases.items():
        if v is not None:
            updated_phases[k] = int(v)

    # Re-evaluate risk
    risk_res = evaluate_risk(updated_phases, timeseries, bowling_arm=bowling_arm, camera_angle=camera_angle)

    analysis_data["phases"] = updated_phases
    analysis_data["events_confirmed"] = True
    analysis_data["key_measurements"] = [m.dict() for m in risk_res["key_measurements"]]
    analysis_data["overall_screening_score"] = risk_res["overall_score"]
    analysis_data["overall_concern_level"] = risk_res["overall_concern_level"]
    analysis_data["risk_indicators"] = [i.dict() for i in risk_res["indicators"]]

    # Save updated snapshot images for the new phase markers
    phase_frame_map = {
        "back_foot_contact": updated_phases.get("back_foot_contact"),
        "front_foot_contact": updated_phases.get("front_foot_contact"),
        "ball_release": updated_phases.get("ball_release"),
        "follow_through": updated_phases.get("follow_through")
    }

    annotated_frames_urls = dict(analysis_data.get("annotated_frames", {}))
    for phase_name, f_idx in phase_frame_map.items():
        if f_idx is not None:
            img_bytes = get_frame_image_bytes(analysis_data, f_idx)
            if img_bytes:
                snap_filename = f"{analysis_id}_{phase_name}.jpg"
                snap_path = os.path.join(settings.OUTPUTS_DIR, snap_filename)
                with open(snap_path, "wb") as f:
                    f.write(img_bytes)
                annotated_frames_urls[phase_name] = f"/api/v1/outputs/{snap_filename}?t={int(cv2.getTickCount())}"

    analysis_data["annotated_frames"] = annotated_frames_urls

    # Re-generate recommendations
    ai_recs = generate_ai_recommendations(analysis_data)
    analysis_data["ai_recommendations"] = ai_recs.dict()

    return analysis_data


def _save_landmarks_file(
    analysis_id: str,
    fps: float,
    total_frames: int,
    raw_landmarks_per_frame: List[Dict[int, Dict[str, float]]]
) -> str:
    """Persists compact per-frame pose landmarks to outputs/{analysis_id}_landmarks.json."""
    compact_frames: List[Dict[str, List[float]]] = []
    for frame_lms in raw_landmarks_per_frame:
        compact_frame: Dict[str, List[float]] = {}
        for idx, lm in frame_lms.items():
            compact_frame[str(idx)] = [
                round(float(lm.get("x", 0.0)), 4),
                round(float(lm.get("y", 0.0)), 4),
                round(float(lm.get("visibility", 1.0)), 3),
            ]
        compact_frames.append(compact_frame)

    payload = {
        "analysis_id": analysis_id,
        "fps": float(fps),
        "total_frames": int(total_frames),
        "frames": compact_frames,
    }
    landmarks_path = os.path.join(settings.OUTPUTS_DIR, f"{analysis_id}_landmarks.json")
    with open(landmarks_path, "w", encoding="utf-8") as f:
        json.dump(payload, f, separators=(",", ":"))
    return landmarks_path


def get_analysis_landmarks(analysis_data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Returns per-frame pose landmarks for an analysis session.
    Loads from cached JSON if present; otherwise extracts once from the original video and caches it.
    """
    analysis_id = analysis_data["analysis_id"]
    landmarks_path = os.path.join(settings.OUTPUTS_DIR, f"{analysis_id}_landmarks.json")
    if os.path.exists(landmarks_path):
        with open(landmarks_path, "r", encoding="utf-8") as f:
            return json.load(f)

    orig_url = analysis_data.get("original_video_url", "")
    orig_filename = os.path.basename(orig_url) if orig_url else ""
    orig_path = os.path.join(settings.UPLOADS_DIR, orig_filename)
    if not orig_filename or not os.path.exists(orig_path):
        return {
            "analysis_id": analysis_id,
            "fps": float(analysis_data.get("fps", 30.0)),
            "total_frames": int(analysis_data.get("total_frames", 0)),
            "frames": [],
        }

    cap = cv2.VideoCapture(orig_path)
    if not cap.isOpened():
        return {
            "analysis_id": analysis_id,
            "fps": float(analysis_data.get("fps", 30.0)),
            "total_frames": int(analysis_data.get("total_frames", 0)),
            "frames": [],
        }

    fps = cap.get(cv2.CAP_PROP_FPS) or float(analysis_data.get("fps", 30.0))
    estimator = PoseEstimator()
    all_raw_landmarks: List[Dict[int, Dict[str, float]]] = []
    while True:
        ret, frame = cap.read()
        if not ret:
            break
        landmarks = estimator.process_frame(frame)
        lm_dict: Dict[int, Dict[str, float]] = {}
        if landmarks:
            for idx, lm in enumerate(landmarks):
                vis = getattr(lm, "visibility", 1.0)
                lm_dict[idx] = {
                    "x": lm.x,
                    "y": lm.y,
                    "visibility": vis if vis is not None else 1.0,
                }
        all_raw_landmarks.append(lm_dict)
    cap.release()

    _save_landmarks_file(analysis_id, fps, len(all_raw_landmarks), all_raw_landmarks)
    with open(landmarks_path, "r", encoding="utf-8") as f:
        return json.load(f)
