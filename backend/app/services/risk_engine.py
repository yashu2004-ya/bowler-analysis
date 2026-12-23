from typing import Dict, List, Any, Optional
from app.schemas.analysis import RiskIndicator, JointMeasurement

def evaluate_risk(
    phases: Dict[str, Optional[int]],
    timeseries_metrics: Dict[str, List[float]],
    bowling_arm: str = "Right",
    camera_angle: str = "Side View"
) -> Dict[str, Any]:
    """
    Evaluates biomechanical movement risks against transparent sports science guidelines.
    Calculates overall screening score (0-100) and produces detailed region indicators.
    """
    indicators: List[RiskIndicator] = []
    key_measurements: List[JointMeasurement] = []
    
    ffc_frame = phases.get("front_foot_contact") or (len(timeseries_metrics.get("front_knee_angle", [])) // 2)
    release_frame = phases.get("ball_release") or min(ffc_frame + 5, len(timeseries_metrics.get("front_knee_angle", [])) - 1)
    
    # 1. Front Knee Flexion at Front Foot Contact (FFC)
    # Healthy brace range: 155° - 175° (extended/firm knee absorbs less knee joint load and transfers energy better)
    # Excessive collapse/flexion: < 140° increases patellar and lower back shear load
    knee_angles = timeseries_metrics.get("front_knee_angle", [])
    if knee_angles and 0 <= ffc_frame < len(knee_angles):
        ffc_knee = knee_angles[ffc_frame]
    else:
        ffc_knee = 160.0

    if ffc_knee < 135.0:
        knee_concern = "high"
        knee_impact = 25
        knee_msg = f"Your front knee bends sharply to {ffc_knee}° at landing (collapsing brace). A deeply bent front knee increases ground impact shock sent up into your lower back."
        knee_tip = "Work on front leg bracing drills to maintain a firm lead knee upon crease landing."
    elif ffc_knee < 150.0:
        knee_concern = "moderate"
        knee_impact = 12
        knee_msg = f"Front knee shows moderate flexion ({ffc_knee}°) at foot strike. Ideal landing brace is typically 155°–175°."
        knee_tip = "Strengthen your quadriceps and practice landing softly on the ball of your foot."
    else:
        knee_concern = "low"
        knee_impact = 0
        knee_msg = f"Good front knee brace observed ({ffc_knee}°). This provides efficient energy transfer through the crease."
        knee_tip = "Maintain your current stable front-knee extension."

    indicators.append(RiskIndicator(
        region="front_knee",
        region_title="Front Knee & Landing Leg",
        concern_level=knee_concern,
        score_impact=knee_impact,
        observed_metric="Front Knee Flexion at Landing",
        measured_value=f"{ffc_knee}°",
        recommended_range="155° – 175° (Firm Brace)",
        explanation=knee_msg,
        coaching_tip=knee_tip
    ))
    key_measurements.append(JointMeasurement(
        name="front_knee_angle",
        display_name="Front Knee Angle (Landing)",
        value=ffc_knee,
        phase="Front Foot Contact",
        normal_range="155° – 175°",
        concern_level=knee_concern,
        explanation=knee_msg
    ))

    # 2. Trunk Lean / Lateral Flexion
    # Normal athletic trunk tilt: 10° - 25°
    # Excessive lateral flexion / hyperextension: > 35°
    trunk_angles = timeseries_metrics.get("trunk_lean_angle", [])
    if trunk_angles and 0 <= release_frame < len(trunk_angles):
        rel_trunk = trunk_angles[release_frame]
    else:
        rel_trunk = 18.0

    if rel_trunk > 36.0:
        trunk_concern = "high"
        trunk_impact = 25
        trunk_msg = f"Your upper body tilts {rel_trunk}° from vertical near ball release. Heavy sideways trunk lean places high asymmetric stress on lumbar vertebrae."
        trunk_tip = "Focus on keeping your spine tall and aligned towards the target stumps through delivery."
    elif rel_trunk > 26.0:
        trunk_concern = "moderate"
        trunk_impact = 10
        trunk_msg = f"Moderate trunk lean observed ({rel_trunk}°). Slightly above the ideal 10°–25° zone."
        trunk_tip = "Core stability exercises like side planks help control trunk angle at delivery."
    else:
        trunk_concern = "low"
        trunk_impact = 0
        trunk_msg = f"Optimal upright spine alignment ({rel_trunk}°). Minimal lateral lumbar strain detected."
        trunk_tip = "Keep maintaining balanced posture through the bowling stride."

    indicators.append(RiskIndicator(
        region="lower_back",
        region_title="Lower Back & Lumbar Spine",
        concern_level=trunk_concern,
        score_impact=trunk_impact,
        observed_metric="Trunk Lateral Inclination",
        measured_value=f"{rel_trunk}°",
        recommended_range="10° – 25°",
        explanation=trunk_msg,
        coaching_tip=trunk_tip
    ))
    key_measurements.append(JointMeasurement(
        name="trunk_lean_angle",
        display_name="Trunk Lean Angle",
        value=rel_trunk,
        phase="Ball Release",
        normal_range="10° – 25°",
        concern_level=trunk_concern,
        explanation=trunk_msg
    ))

    # 3. Bowling Elbow Angle (Screening for excessive flex / hyperextension)
    # ICC bowling regulation benchmark: max 15° allowable flexion from arm horizontal to release
    elbow_angles = timeseries_metrics.get("bowling_elbow_angle", [])
    if elbow_angles and 0 <= release_frame < len(elbow_angles):
        rel_elbow = elbow_angles[release_frame]
    else:
        rel_elbow = 168.0

    if rel_elbow < 150.0:
        elbow_concern = "high"
        elbow_impact = 20
        elbow_msg = f"Elbow flexion measured at {rel_elbow}° during delivery. Prominent bend detected which could strain medial elbow ligaments and does not conform to straight arm delivery guidelines."
        elbow_tip = "Review your delivery stride with a bowling coach to maintain a smooth, straight arm swing."
    elif rel_elbow < 165.0:
        elbow_concern = "moderate"
        elbow_impact = 8
        elbow_msg = f"Slight elbow bend ({rel_elbow}°) noted prior to release. Acceptable within natural motion variations."
        elbow_tip = "Engage latissimus dorsi and shoulder stabilizers for a consistent bowling circle."
    else:
        elbow_concern = "low"
        elbow_impact = 0
        elbow_msg = f"Clean, extended bowling arm ({rel_elbow}°). Smooth rotation through release arc."
        elbow_tip = "Maintain current arm path and rhythm."

    indicators.append(RiskIndicator(
        region="bowling_elbow",
        region_title="Bowling Arm & Elbow",
        concern_level=elbow_concern,
        score_impact=elbow_impact,
        observed_metric="Elbow Extension at Release",
        measured_value=f"{rel_elbow}°",
        recommended_range="165° – 180° (Straight Arm)",
        explanation=elbow_msg,
        coaching_tip=elbow_tip
    ))
    key_measurements.append(JointMeasurement(
        name="bowling_elbow_angle",
        display_name="Bowling Elbow Angle",
        value=rel_elbow,
        phase="Ball Release",
        normal_range="165° – 180°",
        concern_level=elbow_concern,
        explanation=elbow_msg
    ))

    # 4. Shoulder Alignment & Rotation
    sh_angles = timeseries_metrics.get("shoulder_alignment_angle", [])
    if sh_angles and 0 <= ffc_frame < len(sh_angles):
        ffc_sh = sh_angles[ffc_frame]
    else:
        ffc_sh = 82.0

    if ffc_sh > 105.0 or ffc_sh < 60.0:
        sh_concern = "moderate"
        sh_impact = 10
        sh_msg = f"Shoulder orientation ({ffc_sh}°) indicates counter-rotation between upper body and hips."
        sh_tip = "Coordinate your run-up angle so hips and shoulders move together towards target."
    else:
        sh_concern = "low"
        sh_impact = 0
        sh_msg = f"Shoulder alignment ({ffc_sh}°) is well synchronized with lower body mechanics."
        sh_tip = "Good alignment observed. Keep standard pre-delivery focus."

    indicators.append(RiskIndicator(
        region="bowling_shoulder",
        region_title="Shoulders & Rotator Cuff",
        concern_level=sh_concern,
        score_impact=sh_impact,
        observed_metric="Shoulder Counter-Rotation Proxy",
        measured_value=f"{ffc_sh}°",
        recommended_range="75° – 95°",
        explanation=sh_msg,
        coaching_tip=sh_tip
    ))
    key_measurements.append(JointMeasurement(
        name="shoulder_alignment_angle",
        display_name="Shoulder-Hip Alignment",
        value=ffc_sh,
        phase="Front Foot Contact",
        normal_range="75° – 95°",
        concern_level=sh_concern,
        explanation=sh_msg
    ))

    # 5. Landing Ankle & Base Stability
    # Evaluate back knee and front ankle stability
    back_knee_angles = timeseries_metrics.get("back_knee_angle", [])
    bfc_frame = phases.get("back_foot_contact") or max(0, ffc_frame - 6)
    if back_knee_angles and 0 <= bfc_frame < len(back_knee_angles):
        bfc_knee = back_knee_angles[bfc_frame]
    else:
        bfc_knee = 145.0

    if bfc_knee < 125.0:
        ankle_concern = "moderate"
        ankle_impact = 8
        ankle_msg = f"Back leg sinks deeply ({bfc_knee}°) at back foot contact, suggesting lost momentum and heavier landing impact."
        ankle_tip = "Practice bounding and plyometrics to maintain quick, spring-like back foot contact."
    else:
        ankle_concern = "low"
        ankle_impact = 0
        ankle_msg = f"Crisp back foot landing observed ({bfc_knee}°). Smooth transition into delivery stride."
        ankle_tip = "Good rear foot mechanics."

    indicators.append(RiskIndicator(
        region="landing_ankle",
        region_title="Landing Ankle & Feet",
        concern_level=ankle_concern,
        score_impact=ankle_impact,
        observed_metric="Back Knee & Landing Transition",
        measured_value=f"{bfc_knee}°",
        recommended_range="135° – 165°",
        explanation=ankle_msg,
        coaching_tip=ankle_tip
    ))
    key_measurements.append(JointMeasurement(
        name="back_knee_angle",
        display_name="Back Knee Flexion (BFC)",
        value=bfc_knee,
        phase="Back Foot Contact",
        normal_range="135° – 165°",
        concern_level=ankle_concern,
        explanation=ankle_msg
    ))

    # Calculate overall score: 100 base minus deductions
    total_deduction = sum(ind.score_impact for ind in indicators)
    overall_score = max(35, min(98, 100 - total_deduction))

    if overall_score >= 82:
        overall_level = "Low Concern"
    elif overall_score >= 65:
        overall_level = "Moderate Concern"
    else:
        overall_level = "High Concern"

    return {
        "overall_score": overall_score,
        "overall_concern_level": overall_level,
        "indicators": indicators,
        "key_measurements": key_measurements
    }
