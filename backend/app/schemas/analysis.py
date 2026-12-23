from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field

class VideoUploadResponse(BaseModel):
    analysis_id: str
    filename: str
    duration_sec: float
    fps: float
    total_frames: int
    resolution: str
    video_url: str

class PhaseMarkers(BaseModel):
    run_up_start: Optional[int] = None
    back_foot_contact: Optional[int] = None
    front_foot_contact: Optional[int] = None
    ball_release: Optional[int] = None
    follow_through: Optional[int] = None

class JointMeasurement(BaseModel):
    name: str
    display_name: str
    value: float
    unit: str = "deg"
    phase: str
    normal_range: str
    concern_level: str  # low, moderate, high, insufficient
    explanation: str

class RiskIndicator(BaseModel):
    region: str # lower_back, front_knee, bowling_shoulder, bowling_elbow, landing_ankle
    region_title: str
    concern_level: str # low, moderate, high, insufficient
    score_impact: int
    observed_metric: str
    measured_value: str
    recommended_range: str
    explanation: str
    evidence_frame_url: Optional[str] = None
    coaching_tip: str

class RecommendationItem(BaseModel):
    title: str
    priority: str # High, Medium, Low
    category: str # Technique, Physical Conditioning, Recording Setup
    description: str
    drill_suggestion: Optional[str] = None

class AIRecommendationsResponse(BaseModel):
    analysis_id: str
    source: str # "gemini" or "fallback"
    summary: str
    movements_to_review: List[str]
    coaching_priorities: List[RecommendationItem]
    next_steps: List[str]
    consult_advice: str
    recording_improvements: Optional[str] = None

class AIQuestionRequest(BaseModel):
    analysis_id: str
    question: str

class AIQuestionResponse(BaseModel):
    question: str
    answer: str
    source: str

class FullAnalysisResult(BaseModel):
    analysis_id: str
    bowler_name: Optional[str] = "Bowler"
    age: Optional[int] = None
    bowling_arm: str = "Right"
    camera_angle: str = "Side View"
    created_at: str
    status: str
    progress: int = 100
    
    # Video details
    original_video_url: str
    processed_video_url: Optional[str] = None
    thumbnail_url: Optional[str] = None
    fps: float
    total_frames: int
    duration_sec: float
    
    # Biomechanics
    phases: PhaseMarkers
    pose_detection_coverage_pct: float
    confidence_score_pct: float
    joint_angles_timeseries: Dict[str, List[float]] # frame-by-frame angles
    key_measurements: List[JointMeasurement]
    
    # Risk
    overall_screening_score: int # 0-100 (higher = healthier/lower concern)
    overall_concern_level: str # Low Concern, Moderate Concern, High Concern
    risk_indicators: List[RiskIndicator]
    annotated_frames: Dict[str, str] # phase -> image_url
    events_confirmed: Optional[bool] = False
    auto_phases: Optional[PhaseMarkers] = None
    
    # AI recommendations
    ai_recommendations: Optional[AIRecommendationsResponse] = None
    pdf_report_url: Optional[str] = None
    # Diagnostics
    diagnostics: Optional[Dict[str, Any]] = None
