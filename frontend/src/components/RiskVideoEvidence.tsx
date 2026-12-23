import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Eye,
  Layers,
  Clock,
  CheckCircle,
} from 'lucide-react';
import type { AnalysisLandmarksResponse, FullAnalysisResult, RiskIndicator } from '../types';
import { fetchAnalysisLandmarks, getFramePreviewUrl } from '../services/api';

interface RiskVideoEvidenceProps {
  analysis: FullAnalysisResult;
  selectedRegion: string;
  onSelectRegion: (region: string) => void;
}

type SeverityLevel = 'high' | 'moderate' | 'low';

const SEVERITY_ORDER: Record<string, number> = {
  high: 0,
  moderate: 1,
  low: 2,
  insufficient: 3,
};

const POSE_CONNECTIONS: Array<[number, number]> = [
  [11, 12],
  [11, 13],
  [13, 15],
  [12, 14],
  [14, 16],
  [11, 23],
  [12, 24],
  [23, 24],
  [23, 25],
  [25, 27],
  [27, 29],
  [29, 31],
  [24, 26],
  [26, 28],
  [28, 30],
  [30, 32],
];

function getPhaseInfoForRegion(
  region: string,
  analysis: FullAnalysisResult
): { phaseKey: string; phaseLabel: string; frameIdx: number } {
  const total = Math.max(1, analysis.total_frames || 1);
  const p = analysis.phases || {};
  switch (region) {
    case 'front_knee':
      return {
        phaseKey: 'front_foot_contact',
        phaseLabel: 'Front Foot Contact (FFC)',
        frameIdx: p.front_foot_contact ?? Math.floor(total * 0.55),
      };
    case 'landing_ankle':
      return {
        phaseKey: 'back_foot_contact',
        phaseLabel: 'Back Foot Contact (BFC)',
        frameIdx: p.back_foot_contact ?? Math.floor(total * 0.4),
      };
    case 'bowling_elbow':
      return {
        phaseKey: 'ball_release',
        phaseLabel: 'Ball Release',
        frameIdx: p.ball_release ?? Math.floor(total * 0.7),
      };
    case 'lower_back':
      return {
        phaseKey: 'ball_release',
        phaseLabel: 'Ball Release',
        frameIdx: p.ball_release ?? Math.floor(total * 0.7),
      };
    case 'bowling_shoulder':
      return {
        phaseKey: 'front_foot_contact',
        phaseLabel: 'Front Foot Contact (FFC)',
        frameIdx: p.front_foot_contact ?? Math.floor(total * 0.55),
      };
    default:
      return {
        phaseKey: 'front_foot_contact',
        phaseLabel: 'Front Foot Contact (FFC)',
        frameIdx: p.front_foot_contact ?? Math.floor(total * 0.55),
      };
  }
}

function getTargetLandmarksForRegion(region: string, bowlingArm: string): {
  indices: number[];
  connections: Array<[number, number]>;
  targetZoom: number;
} {
  const isRight = (bowlingArm || 'Right').toLowerCase() === 'right';
  switch (region) {
    case 'front_knee':
      return isRight
        ? { indices: [23, 25, 27, 29, 31], connections: [[23, 25], [25, 27], [27, 29], [29, 31]], targetZoom: 2.2 }
        : { indices: [24, 26, 28, 30, 32], connections: [[24, 26], [26, 28], [28, 30], [30, 32]], targetZoom: 2.2 };
    case 'landing_ankle':
      return isRight
        ? { indices: [24, 26, 28, 30, 32], connections: [[24, 26], [26, 28], [28, 30], [30, 32]], targetZoom: 2.2 }
        : { indices: [23, 25, 27, 29, 31], connections: [[23, 25], [25, 27], [27, 29], [29, 31]], targetZoom: 2.2 };
    case 'bowling_elbow':
      return isRight
        ? { indices: [12, 14, 16], connections: [[12, 14], [14, 16]], targetZoom: 2.3 }
        : { indices: [11, 13, 15], connections: [[11, 13], [13, 15]], targetZoom: 2.3 };
    case 'bowling_shoulder':
      return {
        indices: [11, 12, 23, 24],
        connections: [[11, 12], [11, 23], [12, 24]],
        targetZoom: 1.95,
      };
    case 'lower_back':
      return {
        indices: [11, 12, 23, 24],
        connections: [[11, 12], [11, 23], [12, 24], [23, 24]],
        targetZoom: 1.9,
      };
    default:
      return { indices: [11, 12, 23, 24], connections: [[11, 12], [23, 24]], targetZoom: 1.8 };
  }
}

function drawLandmarksOnCanvas(
  canvas: HTMLCanvasElement | null,
  naturalWidth: number,
  naturalHeight: number,
  frameLms: Record<string, [number, number, number]> | null,
  regionSpec: { indices: number[]; connections: Array<[number, number]> },
  concernLevel: string,
  showOverlay: boolean
) {
  if (!canvas || naturalWidth <= 0 || naturalHeight <= 0) return;
  if (canvas.width !== naturalWidth || canvas.height !== naturalHeight) {
    canvas.width = naturalWidth;
    canvas.height = naturalHeight;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!showOverlay || !frameLms) return;
  const w = canvas.width;
  const h = canvas.height;

  ctx.lineWidth = 2.5;
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.5)';
  for (const [s, e] of POSE_CONNECTIONS) {
    const p1 = frameLms[String(s)];
    const p2 = frameLms[String(e)];
    if (p1 && p2 && p1[2] >= 0.25 && p2[2] >= 0.25) {
      ctx.beginPath();
      ctx.moveTo(p1[0] * w, p1[1] * h);
      ctx.lineTo(p2[0] * w, p2[1] * h);
      ctx.stroke();
    }
  }

  const sevColor =
    concernLevel === 'high'
      ? '#DC2626'
      : concernLevel === 'moderate'
      ? '#D97706'
      : '#047857';

  ctx.lineWidth = 5;
  ctx.strokeStyle = sevColor;
  for (const [s, e] of regionSpec.connections) {
    const p1 = frameLms[String(s)];
    const p2 = frameLms[String(e)];
    if (p1 && p2 && p1[2] >= 0.25 && p2[2] >= 0.25) {
      ctx.beginPath();
      ctx.moveTo(p1[0] * w, p1[1] * h);
      ctx.lineTo(p2[0] * w, p2[1] * h);
      ctx.stroke();
    }
  }

  for (const idx of regionSpec.indices) {
    const pt = frameLms[String(idx)];
    if (pt && pt[2] >= 0.25) {
      ctx.beginPath();
      ctx.arc(pt[0] * w, pt[1] * h, 8, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = sevColor;
      ctx.stroke();
    }
  }
}

function computeLandmarkZoom(
  frameLms: Record<string, [number, number, number]> | null,
  regionSpec: { indices: number[]; targetZoom: number }
): { available: boolean; scale: number; tx: number; ty: number } {
  if (!frameLms) {
    return { available: false, scale: 1, tx: 0, ty: 0 };
  }
  const validPts = regionSpec.indices
    .map((idx) => frameLms[String(idx)])
    .filter((pt): pt is [number, number, number] => Boolean(pt && pt[2] >= 0.25));

  if (validPts.length === 0) {
    return { available: false, scale: 1, tx: 0, ty: 0 };
  }

  const minX = Math.min(...validPts.map((p) => p[0]));
  const maxX = Math.max(...validPts.map((p) => p[0]));
  const minY = Math.min(...validPts.map((p) => p[1]));
  const maxY = Math.max(...validPts.map((p) => p[1]));

  const spanX = maxX - minX;
  const spanY = maxY - minY;
  // Ensure generous padding so no important landmarks are cropped
  const fitScale = 0.8 / Math.max(spanX + 0.18, spanY + 0.18, 0.28);
  const scale = Math.max(1.35, Math.min(regionSpec.targetZoom, fitScale));

  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const maxOffset = ((scale - 1) / (2 * scale)) * 100;
  const tx = Math.max(-maxOffset, Math.min(maxOffset, (0.5 - cx) * 100));
  const ty = Math.max(-maxOffset, Math.min(maxOffset, (0.5 - cy) * 100));

  return { available: true, scale, tx, ty };
}

export const RiskVideoEvidence: React.FC<RiskVideoEvidenceProps> = ({
  analysis,
  selectedRegion,
  onSelectRegion,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameOrigImgRef = useRef<HTMLImageElement>(null);
  const frameOrigCanvasRef = useRef<HTMLCanvasElement>(null);
  const frameZoomImgRef = useRef<HTMLImageElement>(null);
  const frameZoomCanvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);

  const [landmarksData, setLandmarksData] = useState<AnalysisLandmarksResponse | null>(null);
  const [landmarksLoading, setLandmarksLoading] = useState<boolean>(false);
  const [landmarksError, setLandmarksError] = useState<string | null>(null);

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackRate, setPlaybackRate] = useState<0.25 | 0.5 | 1>(0.5);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(analysis.duration_sec || 1);
  const [autoZoom, setAutoZoom] = useState<boolean>(true);
  const [showOverlay, setShowOverlay] = useState<boolean>(true);
  const [useProcessedVideo, setUseProcessedVideo] = useState<boolean>(false);
  const [trackingAvailable, setTrackingAvailable] = useState<boolean>(true);

  const [zoomTransform, setZoomTransform] = useState<{ scale: number; tx: number; ty: number }>({
    scale: 1,
    tx: 0,
    ty: 0,
  });

  // Sort indicators strictly: High -> Moderate -> Low -> Insufficient
  const sortedConcerns = useMemo<RiskIndicator[]>(() => {
    const list = [...(analysis.risk_indicators || [])];
    return list.sort(
      (a, b) =>
        (SEVERITY_ORDER[a.concern_level?.toLowerCase()] ?? 9) -
        (SEVERITY_ORDER[b.concern_level?.toLowerCase()] ?? 9)
    );
  }, [analysis.risk_indicators]);

  const severityCounts = useMemo(() => {
    return {
      high: sortedConcerns.filter((c) => c.concern_level === 'high').length,
      moderate: sortedConcerns.filter((c) => c.concern_level === 'moderate').length,
      low: sortedConcerns.filter((c) => c.concern_level === 'low').length,
    };
  }, [sortedConcerns]);

  const initialSeverity: SeverityLevel =
    severityCounts.high > 0 ? 'high' : severityCounts.moderate > 0 ? 'moderate' : 'low';
  const [selectedSeverity, setSelectedSeverity] = useState<SeverityLevel>(initialSeverity);

  const activeConcernIndex = Math.max(
    0,
    sortedConcerns.findIndex((c) => c.region === selectedRegion)
  );
  const activeConcern = sortedConcerns[activeConcernIndex] || sortedConcerns[0];

  // Keep selectedSeverity synced if activeConcern changes via top bar or anatomy panel
  useEffect(() => {
    const lvl = activeConcern?.concern_level;
    if (lvl === 'high' || lvl === 'moderate' || lvl === 'low') {
      setSelectedSeverity(lvl);
    }
  }, [activeConcern?.region, activeConcern?.concern_level]);

  const concernsInSelectedSeverity = useMemo(
    () => sortedConcerns.filter((c) => c.concern_level === selectedSeverity),
    [sortedConcerns, selectedSeverity]
  );

  const fps = analysis.fps && analysis.fps > 0 ? analysis.fps : 30;
  const totalFrames = Math.max(1, analysis.total_frames || 1);
  const phaseInfo = useMemo(
    () => getPhaseInfoForRegion(activeConcern?.region || selectedRegion, analysis),
    [activeConcern?.region, selectedRegion, analysis]
  );

  // Fetch per-frame landmarks for the current analysis session
  useEffect(() => {
    let cancelled = false;
    setLandmarksData(null);
    setLandmarksError(null);
    setLandmarksLoading(true);

    fetchAnalysisLandmarks(analysis.analysis_id)
      .then((data) => {
        if (!cancelled) {
          setLandmarksData(data);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLandmarksError('Pose landmark coordinates unavailable for this session.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLandmarksLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [analysis.analysis_id]);

  // Apply playbackRate whenever it changes
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate, useProcessedVideo]);

  // Helper: find nearest valid landmark frame within +/- 8 frames
  const getFrameLandmarks = (frameIdx: number): Record<string, [number, number, number]> | null => {
    if (!landmarksData || !landmarksData.frames || landmarksData.frames.length === 0) return null;
    const frames = landmarksData.frames;
    const clamped = Math.max(0, Math.min(frames.length - 1, frameIdx));
    if (frames[clamped] && Object.keys(frames[clamped]).length > 0) {
      return frames[clamped];
    }
    for (let offset = 1; offset <= 8; offset++) {
      if (clamped - offset >= 0 && frames[clamped - offset] && Object.keys(frames[clamped - offset]).length > 0) {
        return frames[clamped - offset];
      }
      if (clamped + offset < frames.length && frames[clamped + offset] && Object.keys(frames[clamped + offset]).length > 0) {
        return frames[clamped + offset];
      }
    }
    return null;
  };

  // Compute landmark-based zoom & draw canvas overlay for the video player
  const syncOverlayAndZoom = (timeSec: number) => {
    const frameIdx = Math.max(0, Math.min(totalFrames - 1, Math.round(timeSec * fps)));
    const frameLms = getFrameLandmarks(frameIdx);
    const regionSpec = getTargetLandmarksForRegion(
      activeConcern?.region || selectedRegion,
      analysis.bowling_arm
    );

    const video = videoRef.current;
    if (video) {
      drawLandmarksOnCanvas(
        canvasRef.current,
        video.videoWidth,
        video.videoHeight,
        frameLms,
        regionSpec,
        activeConcern?.concern_level || 'low',
        showOverlay
      );
    }

    if (!autoZoom) {
      setTrackingAvailable(Boolean(frameLms));
      setZoomTransform({ scale: 1, tx: 0, ty: 0 });
      return;
    }

    const z = computeLandmarkZoom(frameLms, regionSpec);
    setTrackingAvailable(z.available);
    setZoomTransform({ scale: z.scale, tx: z.tx, ty: z.ty });
  };

  // Compute landmark zoom & draw overlays for the side-by-side extracted frames
  const phaseFrameLms = useMemo(
    () => getFrameLandmarks(phaseInfo.frameIdx),
    [landmarksData, phaseInfo.frameIdx]
  );
  const activeRegionSpec = useMemo(
    () => getTargetLandmarksForRegion(activeConcern?.region || selectedRegion, analysis.bowling_arm),
    [activeConcern?.region, selectedRegion, analysis.bowling_arm]
  );
  const frameZoomTransform = useMemo(
    () => computeLandmarkZoom(phaseFrameLms, activeRegionSpec),
    [phaseFrameLms, activeRegionSpec]
  );

  const syncExtractedFrameCanvases = () => {
    const lvl = activeConcern?.concern_level || 'low';
    if (frameOrigImgRef.current) {
      drawLandmarksOnCanvas(
        frameOrigCanvasRef.current,
        frameOrigImgRef.current.naturalWidth,
        frameOrigImgRef.current.naturalHeight,
        phaseFrameLms,
        activeRegionSpec,
        lvl,
        true
      );
    }
    if (frameZoomImgRef.current) {
      drawLandmarksOnCanvas(
        frameZoomCanvasRef.current,
        frameZoomImgRef.current.naturalWidth,
        frameZoomImgRef.current.naturalHeight,
        phaseFrameLms,
        activeRegionSpec,
        lvl,
        true
      );
    }
  };

  useEffect(() => {
    syncExtractedFrameCanvases();
  }, [phaseFrameLms, activeRegionSpec, activeConcern?.concern_level]);

  // Animation loop while playing
  useEffect(() => {
    const tick = () => {
      if (videoRef.current) {
        const t = videoRef.current.currentTime;
        setCurrentTime(t);
        syncOverlayAndZoom(t);
      }
      if (isPlaying) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    if (isPlaying) {
      rafRef.current = requestAnimationFrame(tick);
    }
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [isPlaying, landmarksData, autoZoom, showOverlay, activeConcern?.region]);

  // Jump to concern timestamp & trigger slow-motion preview when concern changes
  const jumpToConcern = (concern: RiskIndicator, shouldPlay: boolean = true) => {
    const info = getPhaseInfoForRegion(concern.region, analysis);
    const targetSec = Math.max(0, info.frameIdx / fps);
    const preRollSec = Math.max(0, targetSec - 0.35);

    const video = videoRef.current;
    if (video) {
      video.playbackRate = 0.5;
      setPlaybackRate(0.5);
      video.currentTime = shouldPlay ? preRollSec : targetSec;
      setCurrentTime(shouldPlay ? preRollSec : targetSec);
      syncOverlayAndZoom(shouldPlay ? preRollSec : targetSec);
      if (shouldPlay) {
        video.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
      }
    }
  };

  useEffect(() => {
    if (!activeConcern) return;
    const info = getPhaseInfoForRegion(activeConcern.region, analysis);
    const targetSec = Math.max(0, info.frameIdx / fps);
    if (videoRef.current && videoRef.current.readyState >= 1) {
      videoRef.current.currentTime = targetSec;
      setCurrentTime(targetSec);
      syncOverlayAndZoom(targetSec);
    }
  }, [selectedRegion, landmarksData]);

  const handleSelectSeverityTab = (level: SeverityLevel) => {
    setSelectedSeverity(level);
    const matching = sortedConcerns.filter((c) => c.concern_level === level);
    if (matching.length > 0) {
      const alreadyInLevel = matching.find((c) => c.region === activeConcern?.region);
      const target = alreadyInLevel || matching[0];
      onSelectRegion(target.region);
      jumpToConcern(target, true);
    }
  };

  const handleTogglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.playbackRate = playbackRate;
      video.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      video.pause();
      setIsPlaying(false);
      syncOverlayAndZoom(video.currentTime);
    }
  };

  const handleReplayConcern = () => {
    if (activeConcern) {
      jumpToConcern(activeConcern, true);
    }
  };

  const handleScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    const t = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = t;
    }
    setCurrentTime(t);
    syncOverlayAndZoom(t);
  };

  const handlePrevConcern = () => {
    if (sortedConcerns.length === 0) return;
    const prevIdx = (activeConcernIndex - 1 + sortedConcerns.length) % sortedConcerns.length;
    const target = sortedConcerns[prevIdx];
    onSelectRegion(target.region);
    jumpToConcern(target, true);
  };

  const handleNextConcern = () => {
    if (sortedConcerns.length === 0) return;
    const nextIdx = (activeConcernIndex + 1) % sortedConcerns.length;
    const target = sortedConcerns[nextIdx];
    onSelectRegion(target.region);
    jumpToConcern(target, true);
  };

  const currentFrameIdx = Math.max(0, Math.min(totalFrames - 1, Math.round(currentTime * fps)));
  const lowConfidenceWarning =
    analysis.confidence_score_pct < 70 ||
    analysis.pose_detection_coverage_pct < 70 ||
    analysis.camera_angle !== 'Side View';

  const matchingMeasurement = analysis.key_measurements?.find((m) => {
    if (activeConcern?.region === 'front_knee') return m.name === 'front_knee_angle';
    if (activeConcern?.region === 'lower_back') return m.name === 'trunk_lean_angle';
    if (activeConcern?.region === 'bowling_elbow') return m.name === 'bowling_elbow_angle';
    if (activeConcern?.region === 'bowling_shoulder') return m.name === 'shoulder_alignment_angle';
    if (activeConcern?.region === 'landing_ankle') return m.name === 'back_knee_angle';
    return false;
  });

  const isMeasurementReliable =
    Boolean(matchingMeasurement) &&
    Number.isFinite(matchingMeasurement?.value) &&
    analysis.pose_detection_coverage_pct > 0 &&
    activeConcern?.concern_level !== 'insufficient';

  const extractedFrameUrl =
    analysis.annotated_frames?.[phaseInfo.phaseKey] ||
    getFramePreviewUrl(analysis.analysis_id, phaseInfo.frameIdx);

  const videoSrc =
    useProcessedVideo && analysis.processed_video_url
      ? analysis.processed_video_url
      : analysis.original_video_url;

  const getSeverityPillStyle = (level: string, isActive: boolean) => {
    if (level === 'high') {
      return isActive
        ? 'bg-red-600 text-white border-red-600 shadow-sm'
        : 'bg-risk-highBg text-risk-high border-red-200 hover:border-red-400';
    }
    if (level === 'moderate') {
      return isActive
        ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
        : 'bg-risk-modBg text-risk-mod border-amber-200 hover:border-amber-400';
    }
    return isActive
      ? 'bg-emerald-brand text-white border-emerald-brand shadow-sm'
      : 'bg-risk-lowBg text-risk-low border-emerald-200 hover:border-emerald-400';
  };

  return (
    <section className="mb-10 space-y-6">
      {/* Concern Classification & Severity Navigation Bar */}
      <div className="bg-white rounded-2xl border border-slate-border p-5 sm:p-6 shadow-card">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-border">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase font-bold tracking-wider text-emerald-brand">
                Concern-Based Video Evidence
              </span>
              <span className="text-xs text-slate-secondary">
                • Ordered by Severity (High → Moderate → Low)
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-forest mt-0.5">
              Select a Flagged Concern to Inspect in Slow Motion
            </h2>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-risk-highBg text-risk-high">
              High: {severityCounts.high}
            </span>
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-risk-modBg text-risk-mod">
              Moderate: {severityCounts.moderate}
            </span>
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-risk-lowBg text-risk-low">
              Low: {severityCounts.low}
            </span>

            <div className="flex items-center gap-1 ml-2">
              <button
                type="button"
                onClick={handlePrevConcern}
                className="p-1.5 rounded-lg border border-slate-border hover:bg-slate-50 text-forest"
                title="Previous concern"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-semibold text-slate-secondary px-1.5">
                {activeConcernIndex + 1} / {sortedConcerns.length}
              </span>
              <button
                type="button"
                onClick={handleNextConcern}
                className="p-1.5 rounded-lg border border-slate-border hover:bg-slate-50 text-forest"
                title="Next concern"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Selectable Concern Chips */}
        <div className="flex flex-wrap gap-2.5 pt-4">
          {sortedConcerns.map((concern) => {
            const isActive = concern.region === activeConcern?.region;
            const cPhase = getPhaseInfoForRegion(concern.region, analysis);
            const cTime = (cPhase.frameIdx / fps).toFixed(2);
            return (
              <button
                key={concern.region}
                type="button"
                onClick={() => {
                  onSelectRegion(concern.region);
                  jumpToConcern(concern, true);
                }}
                className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all flex items-center gap-2 ${getSeverityPillStyle(
                  concern.concern_level,
                  isActive
                )}`}
              >
                <span className="uppercase tracking-wide text-[10px] font-bold">
                  {concern.concern_level}
                </span>
                <span>•</span>
                <span>{concern.region_title}</span>
                <span className={`text-[11px] ${isActive ? 'text-white/85' : 'opacity-75'}`}>
                  ({cTime}s)
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Confidence / Camera Angle Warning if applicable */}
      {lowConfidenceWarning && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs sm:text-sm flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Tracking Confidence Notice: </span>
            Pose coverage is {analysis.pose_detection_coverage_pct}% with {analysis.confidence_score_pct}% average landmark confidence
            {analysis.camera_angle !== 'Side View'
              ? ` (${analysis.camera_angle} recorded instead of Side View)`
              : ''}.
            Frames with partial occlusion may reduce automatic zoom or angle precision.
          </div>
        </div>
      )}

      {/* Two-Column Presentation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* LEFT COLUMN – Original Video Evidence */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-border p-5 sm:p-6 shadow-card flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-secondary">
                  Original Video Evidence
                </span>
                <h3 className="text-base sm:text-lg font-bold text-forest">
                  {activeConcern?.region_title} — {phaseInfo.phaseLabel}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                {analysis.processed_video_url && (
                  <button
                    type="button"
                    onClick={() => setUseProcessedVideo((v) => !v)}
                    className={`px-2.5 py-1 rounded-lg border text-xs font-semibold transition-all flex items-center gap-1.5 ${
                      useProcessedVideo
                        ? 'bg-mint-100 border-emerald-brand text-forest'
                        : 'bg-white border-slate-border text-slate-secondary hover:bg-slate-50'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>{useProcessedVideo ? 'Overlay Video' : 'Original Video'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setAutoZoom((z) => !z)}
                  className={`px-2.5 py-1 rounded-lg border text-xs font-semibold transition-all flex items-center gap-1.5 ${
                    autoZoom
                      ? 'bg-emerald-brand border-emerald-brand text-white'
                      : 'bg-white border-slate-border text-slate-secondary hover:bg-slate-50'
                  }`}
                >
                  {autoZoom ? <ZoomIn className="w-3.5 h-3.5" /> : <ZoomOut className="w-3.5 h-3.5" />}
                  <span>{autoZoom ? 'Auto-Zoom On' : 'Auto-Zoom Off'}</span>
                </button>
              </div>
            </div>

            {/* Video Viewport with Landmark-Driven Zoom & Highlight Canvas */}
            <div className="relative w-full aspect-video bg-slate-950 rounded-xl overflow-hidden border border-slate-border">
              <div
                className="w-full h-full relative transition-transform duration-150 ease-out"
                style={{
                  transform: `scale(${zoomTransform.scale}) translate(${zoomTransform.tx}%, ${zoomTransform.ty}%)`,
                  transformOrigin: 'center center',
                }}
              >
                <video
                  ref={videoRef}
                  src={videoSrc}
                  playsInline
                  muted
                  onLoadedMetadata={(e) => {
                    const vid = e.currentTarget;
                    if (vid.duration && Number.isFinite(vid.duration)) {
                      setDuration(vid.duration);
                    }
                    vid.playbackRate = playbackRate;
                    const targetSec = Math.max(0, phaseInfo.frameIdx / fps);
                    vid.currentTime = targetSec;
                    setCurrentTime(targetSec);
                    syncOverlayAndZoom(targetSec);
                  }}
                  onSeeked={(e) => {
                    const t = e.currentTarget.currentTime;
                    setCurrentTime(t);
                    syncOverlayAndZoom(t);
                  }}
                  onEnded={() => setIsPlaying(false)}
                  className="w-full h-full object-contain"
                />
                <canvas
                  ref={canvasRef}
                  className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                />
              </div>

              {/* Live HUD Badges */}
              <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2 pointer-events-none">
                <span className="px-2.5 py-1 rounded-md bg-slate-900/80 text-white text-[11px] font-semibold backdrop-blur-sm flex items-center gap-1.5">
                  <Clock className="w-3 h-3 text-emerald-400" />
                  {currentTime.toFixed(2)}s / {duration.toFixed(2)}s (Frame {currentFrameIdx})
                </span>
                {autoZoom && (
                  <span className="px-2.5 py-1 rounded-md bg-emerald-900/85 text-emerald-100 text-[11px] font-semibold backdrop-blur-sm">
                    {trackingAvailable
                      ? `Landmark Zoom ${zoomTransform.scale.toFixed(1)}x`
                      : 'Landmark unavailable on frame'}
                  </span>
                )}
              </div>

              {landmarksLoading && (
                <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-md bg-slate-900/80 text-white text-[11px]">
                  Loading pose landmarks...
                </div>
              )}
              {landmarksError && (
                <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-md bg-amber-900/85 text-amber-100 text-[11px]">
                  {landmarksError}
                </div>
              )}
            </div>

            {/* Playback & Slow-Motion Controls */}
            <div className="mt-4 space-y-3">
              <input
                type="range"
                min={0}
                max={duration || 1}
                step={0.01}
                value={Math.min(currentTime, duration || 1)}
                onChange={handleScrub}
                className="w-full accent-emerald-700 cursor-pointer"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-brand hover:bg-emerald-hover text-white text-xs font-semibold transition-all"
                  >
                    {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{isPlaying ? 'Pause' : 'Play'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleReplayConcern}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-border bg-white hover:bg-slate-50 text-forest text-xs font-semibold transition-all"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Replay Concern</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowOverlay((s) => !s)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-all ${
                      showOverlay
                        ? 'bg-mint-50 border-emerald-brand text-forest'
                        : 'bg-white border-slate-border text-slate-secondary'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>{showOverlay ? 'Region Highlight On' : 'Highlight Off'}</span>
                  </button>
                </div>

                {/* Speed Selector: 0.25x, 0.5x, 1x */}
                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                  {([0.25, 0.5, 1] as const).map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => setPlaybackRate(rate)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                        playbackRate === rate
                          ? 'bg-white text-forest shadow-sm'
                          : 'text-slate-secondary hover:text-forest'
                      }`}
                    >
                      {rate}x
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Metadata Footer */}
          <div className="mt-4 pt-3 border-t border-slate-border flex flex-wrap items-center justify-between gap-2 text-xs text-slate-secondary">
            <span>
              Phase Timestamp: <strong className="text-forest">{(phaseInfo.frameIdx / fps).toFixed(2)}s</strong> (Frame {phaseInfo.frameIdx})
            </span>
            <span>
              Severity:{' '}
              <strong className="uppercase text-forest">
                {activeConcern?.concern_level || 'low'}
              </strong>
            </span>
          </div>
        </div>

        {/* RIGHT COLUMN – Visual Explanation with Severity Selectors & Side-by-Side Frame + Zoom */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-border p-5 sm:p-6 shadow-card flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-secondary">
                  Visual Explanation
                </span>
                <h3 className="text-base sm:text-lg font-bold text-forest">
                  {concernsInSelectedSeverity.length > 0
                    ? activeConcern?.region_title
                    : `${selectedSeverity.charAt(0).toUpperCase() + selectedSeverity.slice(1)} Severity Concerns`}
                </h3>
              </div>

              {/* Severity Selectors: High | Moderate | Low (replaces Diagram option) */}
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                {(['high', 'moderate', 'low'] as const).map((level) => {
                  const isActive = selectedSeverity === level;
                  const count = severityCounts[level];
                  const activeCls =
                    level === 'high'
                      ? 'bg-red-600 text-white shadow-sm'
                      : level === 'moderate'
                      ? 'bg-amber-600 text-white shadow-sm'
                      : 'bg-emerald-brand text-white shadow-sm';
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => handleSelectSeverityTab(level)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${
                        isActive ? activeCls : 'text-slate-secondary hover:text-forest'
                      }`}
                    >
                      {level} ({count})
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Multiple concern selector within the chosen severity */}
            {concernsInSelectedSeverity.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {concernsInSelectedSeverity.map((c) => {
                  const isSelected = c.region === activeConcern?.region;
                  const cInfo = getPhaseInfoForRegion(c.region, analysis);
                  return (
                    <button
                      key={c.region}
                      type="button"
                      onClick={() => {
                        onSelectRegion(c.region);
                        jumpToConcern(c, true);
                      }}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all ${
                        isSelected
                          ? 'bg-mint-50 border-emerald-brand text-forest shadow-sm'
                          : 'bg-white border-slate-border text-slate-secondary hover:bg-slate-50'
                      }`}
                    >
                      {c.region_title} ({(cInfo.frameIdx / fps).toFixed(2)}s)
                    </button>
                  );
                })}
              </div>
            )}

            {concernsInSelectedSeverity.length === 0 ? (
              <div className="p-8 rounded-xl border border-slate-200 bg-slate-50 text-center">
                <p className="text-sm font-semibold text-forest">
                  No concerns detected at this severity level
                </p>
                <p className="text-xs text-slate-secondary mt-1">
                  Select another severity level above to inspect detected movements and extracted video frames.
                </p>
              </div>
            ) : (
              <>
                {/* Side-by-Side Original Extracted Frame & Landmark-Zoomed View */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Original Extracted Frame */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
                    <div className="px-3 py-1.5 bg-mint-50 border-b border-mint-200 text-[11px] font-semibold text-forest flex items-center justify-between">
                      <span>Original Frame (#{phaseInfo.frameIdx})</span>
                      <span>{(phaseInfo.frameIdx / fps).toFixed(2)}s</span>
                    </div>
                    <div className="relative aspect-video bg-slate-950 overflow-hidden">
                      <img
                        ref={frameOrigImgRef}
                        src={extractedFrameUrl}
                        alt={`Original extracted frame for ${activeConcern?.region_title}`}
                        onLoad={syncExtractedFrameCanvases}
                        className="w-full h-full object-contain"
                      />
                      <canvas
                        ref={frameOrigCanvasRef}
                        className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                      />
                    </div>
                  </div>

                  {/* Automatically Zoomed-In Body Region View */}
                  <div className="rounded-xl border border-emerald-200 bg-slate-50 overflow-hidden">
                    <div className="px-3 py-1.5 bg-emerald-brand text-white text-[11px] font-semibold flex items-center justify-between">
                      <span>Zoomed Region ({frameZoomTransform.available ? `${frameZoomTransform.scale.toFixed(1)}x` : '1.0x'})</span>
                      <span>{phaseInfo.phaseLabel}</span>
                    </div>
                    <div className="relative aspect-video bg-slate-950 overflow-hidden">
                      <div
                        className="w-full h-full relative transition-transform duration-200 ease-out"
                        style={{
                          transform: `scale(${frameZoomTransform.scale}) translate(${frameZoomTransform.tx}%, ${frameZoomTransform.ty}%)`,
                          transformOrigin: 'center center',
                        }}
                      >
                        <img
                          ref={frameZoomImgRef}
                          src={extractedFrameUrl}
                          alt={`Zoomed body region for ${activeConcern?.region_title}`}
                          onLoad={syncExtractedFrameCanvases}
                          className="w-full h-full object-contain"
                        />
                        <canvas
                          ref={frameZoomCanvasRef}
                          className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Measurement Card (only shown when reliably available) */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-[11px] font-semibold text-slate-secondary uppercase">
                      What Was Detected
                    </span>
                    <div className="text-base font-bold text-forest mt-1">
                      {isMeasurementReliable ? activeConcern?.measured_value : 'Measurement unavailable'}
                    </div>
                    <div className="text-[11px] text-slate-secondary mt-0.5">
                      {activeConcern?.observed_metric}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-mint-50 border border-mint-200">
                    <span className="text-[11px] font-semibold text-slate-secondary uppercase">
                      Target Range
                    </span>
                    <div className="text-base font-bold text-emerald-brand mt-1">
                      {activeConcern?.recommended_range}
                    </div>
                    <div className="text-[11px] text-slate-secondary mt-0.5">
                      Phase: {phaseInfo.phaseLabel}
                    </div>
                  </div>
                </div>

                {/* Why It Was Flagged */}
                <div className="p-3.5 rounded-xl bg-slate-50/90 border border-slate-200 text-xs sm:text-sm text-slate-main leading-relaxed">
                  <div className="font-bold text-forest text-xs uppercase tracking-wider mb-1">
                    Why This Movement Was Flagged
                  </div>
                  {activeConcern?.explanation}
                </div>

                {/* Short Coaching Observation */}
                <div className="p-3.5 rounded-xl bg-mint-50/80 border border-mint-200 text-xs sm:text-sm text-forest flex items-start gap-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-brand flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Coaching Observation: </span>
                    {activeConcern?.coaching_tip}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
