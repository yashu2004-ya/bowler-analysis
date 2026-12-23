import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { WorkflowSteps } from '../../components/WorkflowSteps';
import { useAnalysis } from '../../context/AnalysisContext';
import { uploadBowlingVideo, updatePhaseMarkers, getFramePreviewUrl } from '../../services/api';
import {
  Upload,
  Video,
  Play,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Sliders,
  Sparkles,
  ArrowRight,
  Clock,
  Layers,
  ChevronRight,
  Check
} from 'lucide-react';

export const VideoAnalysis: React.FC = () => {
  const navigate = useNavigate();
  const { currentAnalysis, setCurrentAnalysis, loadAnalysis } = useAnalysis();

  // Form State
  const [bowlerName, setBowlerName] = useState('Jasprit Bumrah (Sample)');
  const [age, setAge] = useState<number | undefined>(24);
  const [bowlingArm, setBowlingArm] = useState<'Right' | 'Left'>('Right');
  const [cameraAngle, setCameraAngle] = useState<'Side View' | 'Front View' | 'Rear View'>('Side View');

  // File & Upload State
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStage, setUploadStage] = useState<string>('Uploading video...');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Synchronized video refs
  const origVideoRef = useRef<HTMLVideoElement>(null);
  const overlayVideoRef = useRef<HTMLVideoElement>(null);

  // Manual Phase Sliders State
  const [sliderBfc, setSliderBfc] = useState<number>(0);
  const [sliderFfc, setSliderFfc] = useState<number>(1);
  const [sliderRelease, setSliderRelease] = useState<number>(2);
  const [savingPhases, setSavingPhases] = useState(false);
  const [confirmSuccess, setConfirmSuccess] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync sliders when currentAnalysis changes or on initial analysis completion
  useEffect(() => {
    if (currentAnalysis) {
      const bfc = currentAnalysis.phases.back_foot_contact ?? Math.floor(currentAnalysis.total_frames * 0.35);
      const ffc = currentAnalysis.phases.front_foot_contact ?? Math.max(bfc + 1, Math.floor(currentAnalysis.total_frames * 0.55));
      const rel = currentAnalysis.phases.ball_release ?? Math.max(ffc + 1, Math.floor(currentAnalysis.total_frames * 0.70));
      setSliderBfc(bfc);
      setSliderFfc(ffc);
      setSliderRelease(rel);
      setConfirmSuccess(!!currentAnalysis.events_confirmed);
    }
  }, [currentAnalysis?.analysis_id, currentAnalysis?.events_confirmed]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setErrorMsg(null);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setErrorMsg(null);
    }
  };

  const handleStartAnalysis = async () => {
    if (!selectedFile) {
      setErrorMsg('Please select a video file first.');
      return;
    }

    setUploading(true);
    setErrorMsg(null);
    setUploadProgress(10);
    setUploadStage('Uploading video & initializing OpenCV pipeline...');

    // Progress simulation tied to real stages
    const progressTimer = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev < 35) {
          setUploadStage('Decoding full video & running MediaPipe pose landmark tracking...');
          return prev + 5;
        } else if (prev < 70) {
          setUploadStage('Extracting biomechanical joint angles & spatial kinematic signals...');
          return prev + 4;
        } else if (prev < 90) {
          setUploadStage('Detecting bowling phases & encoding browser-compatible H.264 overlay...');
          return prev + 2;
        }
        return prev;
      });
    }, 400);

    try {
      const uploadRes = await uploadBowlingVideo(
        selectedFile,
        bowlerName,
        age,
        bowlingArm,
        cameraAngle
      );
      clearInterval(progressTimer);
      setUploadStage('Finalizing delivery events & screening report...');
      setUploadProgress(95);

      await loadAnalysis(uploadRes.analysis_id);
      setUploadProgress(100);
      setUploading(false);
    } catch (err: any) {
      clearInterval(progressTimer);
      setErrorMsg(err.message || 'Analysis processing failed. Please ensure the video is clear.');
      setUploading(false);
    }
  };

  // Slider change handlers enforcing chronological order: 0 <= BFC < FFC < Release < total_frames
  const handleBfcChange = (val: number) => {
    setSliderBfc(val);
    if (sliderFfc <= val) {
      const nextFfc = val + 1;
      setSliderFfc(nextFfc);
      if (sliderRelease <= nextFfc) {
        setSliderRelease(nextFfc + 1);
      }
    }
    setConfirmSuccess(false);
  };

  const handleFfcChange = (val: number) => {
    const clampedVal = Math.max(sliderBfc + 1, val);
    setSliderFfc(clampedVal);
    if (sliderRelease <= clampedVal) {
      setSliderRelease(clampedVal + 1);
    }
    setConfirmSuccess(false);
  };

  const handleReleaseChange = (val: number) => {
    const clampedVal = Math.max(sliderFfc + 1, val);
    setSliderRelease(clampedVal);
    setConfirmSuccess(false);
  };

  const handleResetToAuto = () => {
    if (!currentAnalysis) return;
    const auto = currentAnalysis.auto_phases || currentAnalysis.phases;
    const bfc = auto.back_foot_contact ?? Math.floor(currentAnalysis.total_frames * 0.35);
    const ffc = auto.front_foot_contact ?? Math.max(bfc + 1, Math.floor(currentAnalysis.total_frames * 0.55));
    const rel = auto.ball_release ?? Math.max(ffc + 1, Math.floor(currentAnalysis.total_frames * 0.70));
    setSliderBfc(bfc);
    setSliderFfc(ffc);
    setSliderRelease(rel);
    setConfirmSuccess(false);
  };

  const handleConfirmEvents = async () => {
    if (!currentAnalysis) return;
    setSavingPhases(true);
    try {
      const totalF = currentAnalysis.total_frames;
      const ft = Math.min(totalF - 1, sliderRelease + Math.max(5, Math.floor((totalF - sliderRelease) / 2)));
      const payload = {
        run_up_start: currentAnalysis.phases.run_up_start ?? 0,
        back_foot_contact: sliderBfc,
        front_foot_contact: sliderFfc,
        ball_release: sliderRelease,
        follow_through: ft
      };

      const updated = await updatePhaseMarkers(currentAnalysis.analysis_id, payload);
      setCurrentAnalysis(updated);
      setConfirmSuccess(true);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to save confirmed phases.');
    } finally {
      setSavingPhases(false);
    }
  };

  const totalFrames = currentAnalysis?.total_frames || 100;
  const fps = currentAnalysis?.fps || 30;

  // Mid follow-through frame
  const midFtFrame = Math.min(
    totalFrames - 1,
    sliderRelease + Math.max(4, Math.floor((totalFrames - 1 - sliderRelease) / 2))
  );

  return (
    <div className="min-h-screen bg-background">
      <WorkflowSteps currentStep="analysis" hasAnalysis={!!currentAnalysis?.events_confirmed} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        {/* Page Header */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-mint-100 text-forest text-xs font-semibold mb-2">
            <Video className="w-3.5 h-3.5 text-emerald-brand" />
            <span>Biomechanical Video Workspace</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-forest">
            Bowling Video Analysis
          </h1>
          <p className="text-slate-secondary text-sm sm:text-base mt-1 max-w-2xl">
            Upload your bowling clip to detect body landmarks, calculate joint angles, and partition your delivery into the five biomechanical stages.
          </p>
        </div>

        {/* Top Split: Upload & Bowler Details Form + Recording Instructions */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
          {/* Left: Upload Form */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-border p-6 sm:p-8 shadow-card">
            <h2 className="text-lg font-bold text-forest mb-4">
              1. Delivery Details & Video Upload
            </h2>

            {/* Bowler Metadata Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div>
                <label className="block text-xs font-semibold text-slate-main mb-1.5">
                  Bowler Name
                </label>
                <input
                  type="text"
                  value={bowlerName}
                  onChange={(e) => setBowlerName(e.target.value)}
                  placeholder="e.g. Mitchell Starc"
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-brand/20 focus:border-emerald-brand"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-main mb-1.5">
                  Age (Optional)
                </label>
                <input
                  type="number"
                  value={age || ''}
                  onChange={(e) => setAge(e.target.value ? parseInt(e.target.value) : undefined)}
                  placeholder="e.g. 21"
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-brand/20 focus:border-emerald-brand"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-main mb-1.5">
                  Bowling Arm
                </label>
                <select
                  value={bowlingArm}
                  onChange={(e) => setBowlingArm(e.target.value as any)}
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-brand/20 focus:border-emerald-brand"
                >
                  <option value="Right">Right-Arm Pace</option>
                  <option value="Left">Left-Arm Pace</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-main mb-1.5">
                  Camera Angle
                </label>
                <select
                  value={cameraAngle}
                  onChange={(e) => setCameraAngle(e.target.value as any)}
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-brand/20 focus:border-emerald-brand"
                >
                  <option value="Side View">Side View (Recommended)</option>
                  <option value="Front View">Front View</option>
                  <option value="Rear View">Rear View</option>
                </select>
              </div>
            </div>

            {/* Drag & Drop Area */}
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-emerald-brand/30 bg-mint-50/50 hover:bg-mint-100/60 rounded-2xl p-8 text-center cursor-pointer transition-all duration-200"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="video/mp4,video/quicktime,video/x-msvideo"
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="w-14 h-14 rounded-2xl bg-white shadow-soft text-emerald-brand flex items-center justify-center mx-auto mb-3">
                <Upload className="w-7 h-7" />
              </div>
              <p className="text-sm font-semibold text-forest mb-1">
                {selectedFile ? selectedFile.name : "Click to select or drag and drop bowling video"}
              </p>
              <p className="text-xs text-slate-secondary">
                Supported: MP4, MOV, or AVI up to 150MB (max 60 seconds)
              </p>
            </div>

            {/* Error Message */}
            {errorMsg && (
              <div className="mt-4 p-3 rounded-xl bg-risk-highBg border border-risk-high/30 text-risk-high text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Start Button & Progress */}
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              {uploading ? (
                <div className="w-full space-y-2">
                  <div className="flex justify-between text-xs text-slate-secondary">
                    <span>{uploadStage}</span>
                    <span className="font-semibold text-emerald-brand">{uploadProgress}%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-emerald-brand h-full rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              ) : (
                <button
                  onClick={handleStartAnalysis}
                  disabled={!selectedFile}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl font-semibold text-sm bg-emerald-brand hover:bg-emerald-hover text-white shadow-card transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>Start Biomechanical Analysis</span>
                </button>
              )}
            </div>
          </div>

          {/* Right: Recording Instructions Card */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-border p-6 shadow-card flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <HelpCircle className="w-5 h-5 text-emerald-brand" />
                <h3 className="font-bold text-forest text-base">
                  Recording Instructions
                </h3>
              </div>
              <p className="text-xs text-slate-secondary mb-4 leading-relaxed">
                For the highest landmark tracking precision and reliable joint angle metrics, ensure your video follows these guidelines:
              </p>
              <ul className="space-y-3 text-xs text-slate-main">
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-mint-100 text-emerald-brand flex-shrink-0 flex items-center justify-center font-bold text-[10px]">1</span>
                  <span><strong>Side-on View:</strong> Place the camera 8-10m directly side-on to the bowling crease.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-mint-100 text-emerald-brand flex-shrink-0 flex items-center justify-center font-bold text-[10px]">2</span>
                  <span><strong>Tripod Stability:</strong> Keep the device steady at waist height; avoid hand shake.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-mint-100 text-emerald-brand flex-shrink-0 flex items-center justify-center font-bold text-[10px]">3</span>
                  <span><strong>Full Body in Frame:</strong> Ensure head and feet are visible throughout delivery stride.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-mint-100 text-emerald-brand flex-shrink-0 flex items-center justify-center font-bold text-[10px]">4</span>
                  <span><strong>Natural Lighting:</strong> Outdoor daylight or bright indoor nets prevent motion blur.</span>
                </li>
              </ul>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-border text-xs text-slate-secondary">
              <span className="font-semibold text-forest">Note: </span>
              PaceGuard processes videos locally on your machine with full privacy.
            </div>
          </div>
        </div>

        {/* Bottom Section: Analysis Results, Frame Previews & Manual Event Alignment */}
        {currentAnalysis && (
          <div className="space-y-8 bg-white rounded-2xl border border-slate-border p-6 sm:p-8 shadow-card">
            {/* Header Status */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-border gap-4">
              <div>
                <span className="text-xs uppercase font-bold tracking-wider text-emerald-brand">
                  Analysis Pipeline Succeeded
                </span>
                <h2 className="text-xl font-bold text-forest">
                  Biomechanical Video Comparison & Delivery Alignment
                </h2>
              </div>
              <div className="flex items-center gap-3">
                <div className="px-3 py-1.5 rounded-lg bg-mint-100 text-forest text-xs font-semibold">
                  Coverage: {currentAnalysis.pose_detection_coverage_pct}%
                </div>
                <div className="px-3 py-1.5 rounded-lg bg-mint-100 text-forest text-xs font-semibold">
                  Confidence: {currentAnalysis.confidence_score_pct}%
                </div>
              </div>
            </div>

            {/* Side-by-side Video Comparison */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Original Video */}
              <div className="rounded-xl overflow-hidden border border-slate-border bg-slate-900">
                <div className="bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200 flex justify-between">
                  <span>Original Recording</span>
                  <span>{currentAnalysis.duration_sec}s ({currentAnalysis.total_frames} frames)</span>
                </div>
                <video
                  ref={origVideoRef}
                  src={currentAnalysis.original_video_url}
                  controls
                  className="w-full aspect-[4/3] object-contain"
                  onPlay={() => {
                    if (overlayVideoRef.current && overlayVideoRef.current.paused) {
                      overlayVideoRef.current.play().catch(() => {});
                    }
                  }}
                  onPause={() => {
                    if (overlayVideoRef.current && !overlayVideoRef.current.paused) {
                      overlayVideoRef.current.pause();
                    }
                  }}
                  onSeeked={() => {
                    if (origVideoRef.current && overlayVideoRef.current) {
                      if (Math.abs(overlayVideoRef.current.currentTime - origVideoRef.current.currentTime) > 0.1) {
                        overlayVideoRef.current.currentTime = origVideoRef.current.currentTime;
                      }
                    }
                  }}
                />
              </div>

              {/* AI Skeleton Overlay Video */}
              <div className="rounded-xl overflow-hidden border border-emerald-brand/40 bg-slate-900 shadow-sm">
                <div className="bg-forest px-4 py-2 text-xs font-semibold text-white flex justify-between">
                  <span>AI Skeleton & Joint Tracking</span>
                  <span className="text-mint-200">MediaPipe Vision</span>
                </div>
                {currentAnalysis.processed_video_url ? (
                  <video
                    ref={overlayVideoRef}
                    src={currentAnalysis.processed_video_url}
                    controls
                    className="w-full aspect-[4/3] object-contain"
                    onPlay={() => {
                      if (origVideoRef.current && origVideoRef.current.paused) {
                        origVideoRef.current.play().catch(() => {});
                      }
                    }}
                    onPause={() => {
                      if (origVideoRef.current && !origVideoRef.current.paused) {
                        origVideoRef.current.pause();
                      }
                    }}
                    onSeeked={() => {
                      if (origVideoRef.current && overlayVideoRef.current) {
                        if (Math.abs(origVideoRef.current.currentTime - overlayVideoRef.current.currentTime) > 0.1) {
                          origVideoRef.current.currentTime = overlayVideoRef.current.currentTime;
                        }
                      }
                    }}
                  />
                ) : (
                  <div className="aspect-[4/3] flex items-center justify-center text-slate-400 text-sm">
                    Processed video rendered
                  </div>
                )}
              </div>
            </div>

            {/* 2. Bowling Phase Frame Previews (4 Key Events) */}
            <div className="pt-6 border-t border-slate-border">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-bold text-forest flex items-center gap-2">
                    <Layers className="w-4 h-4 text-emerald-brand" />
                    <span>Bowling Phase Key Frame Previews</span>
                  </h3>
                  <p className="text-xs text-slate-secondary mt-0.5">
                    Visual verification of landmark pose overlays at each detected delivery stride phase.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* 1. Back-Foot Contact */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden flex flex-col">
                  <div className="px-3.5 py-2 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
                    <span className="text-xs font-bold text-forest">Back-Foot Contact (BFC)</span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                      Frame {sliderBfc}
                    </span>
                  </div>
                  <div className="relative aspect-[4/3] bg-slate-900 flex items-center justify-center overflow-hidden">
                    <img
                      src={getFramePreviewUrl(currentAnalysis.analysis_id, sliderBfc)}
                      alt="Back-Foot Contact"
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-sm text-white px-2 py-0.5 rounded text-[10px]">
                      {(sliderBfc / fps).toFixed(2)}s
                    </div>
                  </div>
                  <div className="p-3 text-[11px] text-slate-secondary">
                    Initial back-foot landing before delivery stride.
                  </div>
                </div>

                {/* 2. Front-Foot Contact */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden flex flex-col">
                  <div className="px-3.5 py-2 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
                    <span className="text-xs font-bold text-forest">Front-Foot Contact (FFC)</span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                      Frame {sliderFfc}
                    </span>
                  </div>
                  <div className="relative aspect-[4/3] bg-slate-900 flex items-center justify-center overflow-hidden">
                    <img
                      src={getFramePreviewUrl(currentAnalysis.analysis_id, sliderFfc)}
                      alt="Front-Foot Contact"
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-sm text-white px-2 py-0.5 rounded text-[10px]">
                      {(sliderFfc / fps).toFixed(2)}s
                    </div>
                  </div>
                  <div className="p-3 text-[11px] text-slate-secondary">
                    Lead foot impact; critical for knee angle bracing.
                  </div>
                </div>

                {/* 3. Estimated Ball Release */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden flex flex-col">
                  <div className="px-3.5 py-2 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
                    <span className="text-xs font-bold text-forest">Estimated Ball Release</span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                      Frame {sliderRelease}
                    </span>
                  </div>
                  <div className="relative aspect-[4/3] bg-slate-900 flex items-center justify-center overflow-hidden">
                    <img
                      src={getFramePreviewUrl(currentAnalysis.analysis_id, sliderRelease)}
                      alt="Ball Release"
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-sm text-white px-2 py-0.5 rounded text-[10px]">
                      {(sliderRelease / fps).toFixed(2)}s
                    </div>
                  </div>
                  <div className="p-3 text-[11px] text-slate-secondary">
                    Bowling wrist extension at top of delivery arc.
                  </div>
                </div>

                {/* 4. Mid Follow-Through */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden flex flex-col">
                  <div className="px-3.5 py-2 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
                    <span className="text-xs font-bold text-forest">Mid Follow-Through</span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                      Frame {midFtFrame}
                    </span>
                  </div>
                  <div className="relative aspect-[4/3] bg-slate-900 flex items-center justify-center overflow-hidden">
                    <img
                      src={getFramePreviewUrl(currentAnalysis.analysis_id, midFtFrame)}
                      alt="Mid Follow-Through"
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-sm text-white px-2 py-0.5 rounded text-[10px]">
                      {(midFtFrame / fps).toFixed(2)}s
                    </div>
                  </div>
                  <div className="p-3 text-[11px] text-slate-secondary">
                    Deceleration rotation and trunk flexion phase.
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Manual Bowling Phase Alignment Sliders */}
            <div className="pt-6 border-t border-slate-border">
              <div className="mb-4">
                <h3 className="text-base font-bold text-forest flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-emerald-brand" />
                  <span>Manual Bowling Phase Alignment</span>
                </h3>
                <p className="text-xs text-slate-secondary mt-0.5">
                  Fine-tune key delivery frames. Strict chronological order (<code className="text-emerald-700 bg-emerald-50 px-1 py-0.5 rounded">BFC &lt; FFC &lt; Release</code>) is automatically enforced.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 rounded-2xl bg-mint-50/40 border border-mint-200">
                {/* BFC Slider */}
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-xs font-bold text-forest">Back-Foot Contact (BFC)</span>
                    <span className="text-xs font-mono font-bold text-emerald-brand bg-white px-2 py-0.5 rounded border border-mint-200">
                      Frame {sliderBfc}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={Math.max(0, totalFrames - 3)}
                    value={sliderBfc}
                    onChange={(e) => handleBfcChange(parseInt(e.target.value))}
                    className="w-full accent-emerald-brand cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                    <span>Frame 0</span>
                    <span>Frame {totalFrames - 3}</span>
                  </div>
                </div>

                {/* FFC Slider */}
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-xs font-bold text-forest">Front-Foot Contact (FFC)</span>
                    <span className="text-xs font-mono font-bold text-emerald-brand bg-white px-2 py-0.5 rounded border border-mint-200">
                      Frame {sliderFfc}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={sliderBfc + 1}
                    max={Math.max(sliderBfc + 1, totalFrames - 2)}
                    value={sliderFfc}
                    onChange={(e) => handleFfcChange(parseInt(e.target.value))}
                    className="w-full accent-emerald-brand cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                    <span>Min: {sliderBfc + 1}</span>
                    <span>Frame {totalFrames - 2}</span>
                  </div>
                </div>

                {/* Release Slider */}
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-xs font-bold text-forest">Estimated Ball Release</span>
                    <span className="text-xs font-mono font-bold text-emerald-brand bg-white px-2 py-0.5 rounded border border-mint-200">
                      Frame {sliderRelease}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={sliderFfc + 1}
                    max={Math.max(sliderFfc + 1, totalFrames - 1)}
                    value={sliderRelease}
                    onChange={(e) => handleReleaseChange(parseInt(e.target.value))}
                    className="w-full accent-emerald-brand cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                    <span>Min: {sliderFfc + 1}</span>
                    <span>Frame {totalFrames - 1}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons: Reset to Auto Detection & Confirm Event Alignment */}
              <div className="mt-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={handleResetToAuto}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-sm transition-all"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                  <span>Reset to Auto Detection</span>
                </button>

                <div className="flex items-center gap-3 w-full sm:w-auto">
                  {confirmSuccess && (
                    <div className="inline-flex items-center gap-1.5 text-xs text-risk-low font-semibold">
                      <Check className="w-4 h-4 text-risk-low" />
                      <span>Event Alignment Confirmed!</span>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleConfirmEvents}
                    disabled={savingPhases}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-xs bg-emerald-brand hover:bg-emerald-hover text-white shadow-card transition-all disabled:opacity-50"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{savingPhases ? "Recalculating Biomechanics..." : "Confirm Event Alignment"}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Downstream Callout */}
            <div className="pt-6 border-t border-slate-border flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-slate-secondary">
                {currentAnalysis.events_confirmed ? (
                  <span className="text-emerald-700 font-medium">
                    ✓ Event alignment confirmed. Risk screening, AI drills, and PDF report are recalculated and ready.
                  </span>
                ) : (
                  <span>
                    Click <strong>Confirm Event Alignment</strong> above to unlock Risk Detection and AI Recommendations.
                  </span>
                )}
              </div>

              <button
                onClick={() => navigate('/risk-detection')}
                disabled={!currentAnalysis.events_confirmed}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm bg-emerald-brand hover:bg-emerald-hover text-white shadow-soft transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span>Continue to Risk Detection</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
