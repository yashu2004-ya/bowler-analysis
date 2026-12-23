import type { FullAnalysisResult, AnalysisLandmarksResponse } from '../types';

const API_BASE = '/api/v1';

export const uploadBowlingVideo = async (
  file: File,
  bowlerName: string,
  age?: number,
  bowlingArm: string = "Right",
  cameraAngle: string = "Side View"
): Promise<{ analysis_id: string; filename: string }> => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('bowler_name', bowlerName || 'Bowler');
  if (age) formData.append('age', age.toString());
  formData.append('bowling_arm', bowlingArm);
  formData.append('camera_angle', cameraAngle);

  const res = await fetch(`${API_BASE}/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Failed to upload video' }));
    throw new Error(err.detail || 'Upload failed');
  }

  return res.json();
};

export const fetchAnalysisResult = async (analysisId: string): Promise<FullAnalysisResult> => {
  const res = await fetch(`${API_BASE}/analysis/${analysisId}`);
  if (!res.ok) {
    throw new Error('Analysis session not found');
  }
  return res.json();
};

export const updatePhaseMarkers = async (analysisId: string, phases: any): Promise<FullAnalysisResult> => {
  const res = await fetch(`${API_BASE}/analysis/${analysisId}/phases`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(phases),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Failed to update phase markers' }));
    throw new Error(err.detail || 'Phase update failed');
  }
  return res.json();
};

export const getFramePreviewUrl = (analysisId: string, frameIdx: number): string => {
  return `${API_BASE}/analysis/${analysisId}/frame/${frameIdx}`;
};

export const askAnalysisQuestion = async (analysisId: string, question: string): Promise<{ answer: string; source: string }> => {
  const res = await fetch(`${API_BASE}/analysis/question`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ analysis_id: analysisId, question }),
  });
  if (!res.ok) throw new Error('Failed to ask AI question');
  return res.json();
};

export const fetchAnalysisLandmarks = async (analysisId: string): Promise<AnalysisLandmarksResponse> => {
  const res = await fetch(`${API_BASE}/analysis/${analysisId}/landmarks`);
  if (!res.ok) {
    throw new Error('Failed to load pose landmarks');
  }
  return res.json();
};
