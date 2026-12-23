export interface PhaseMarkers {
  run_up_start?: number;
  back_foot_contact?: number;
  front_foot_contact?: number;
  ball_release?: number;
  follow_through?: number;
}

export interface JointMeasurement {
  name: string;
  display_name: string;
  value: number;
  unit: string;
  phase: string;
  normal_range: string;
  concern_level: 'low' | 'moderate' | 'high' | 'insufficient';
  explanation: string;
}

export interface RiskIndicator {
  region: string;
  region_title: string;
  concern_level: 'low' | 'moderate' | 'high' | 'insufficient';
  score_impact: number;
  observed_metric: string;
  measured_value: string;
  recommended_range: string;
  explanation: string;
  evidence_frame_url?: string;
  coaching_tip: string;
}

export interface RecommendationItem {
  title: string;
  priority: 'High' | 'Medium' | 'Low';
  category: string;
  description: string;
  drill_suggestion?: string;
}

export interface AIRecommendationsResponse {
  analysis_id: string;
  source: 'gemini' | 'fallback';
  summary: string;
  movements_to_review: string[];
  coaching_priorities: RecommendationItem[];
  next_steps: string[];
  consult_advice: string;
  recording_improvements?: string;
}

export interface FullAnalysisResult {
  analysis_id: string;
  bowler_name?: string;
  age?: number;
  bowling_arm: string;
  camera_angle: string;
  created_at: string;
  status: string;
  progress: number;
  original_video_url: string;
  processed_video_url?: string;
  thumbnail_url?: string;
  fps: number;
  total_frames: number;
  duration_sec: number;
  phases: PhaseMarkers;
  pose_detection_coverage_pct: number;
  confidence_score_pct: number;
  joint_angles_timeseries: Record<string, number[]>;
  key_measurements: JointMeasurement[];
  overall_screening_score: number;
  overall_concern_level: string;
  risk_indicators: RiskIndicator[];
  annotated_frames: Record<string, string>;
  events_confirmed?: boolean;
  auto_phases?: PhaseMarkers;
  ai_recommendations?: AIRecommendationsResponse;
  pdf_report_url?: string;
}

export interface AnalysisLandmarksResponse {
  analysis_id: string;
  fps: number;
  total_frames: number;
  // Each frame maps landmark index ("0".."32") -> [x, y, visibility]
  frames: Array<Record<string, [number, number, number]>>;
}
