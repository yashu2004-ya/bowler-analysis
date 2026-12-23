import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  Eye,
  Compass,
} from 'lucide-react';
import type { FullAnalysisResult, RiskIndicator } from '../types';

interface VisualTechniqueComparisonProps {
  analysis: FullAnalysisResult;
}

type SeverityKey = 'high' | 'moderate' | 'low';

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

function getCoachingDetailsForRegion(region: string): {
  whatShouldImprove: string;
  whyItMatters: string;
  referenceLabel: string;
  referencePhotoUrl: string;
} {
  switch (region) {
    case 'front_knee':
      return {
        whatShouldImprove:
          'Aim for a firm, braced front knee at Front Foot Contact (typically 155°–175°), landing softly on the ball of the foot rather than collapsing deeply.',
        whyItMatters:
          'A stable front-leg brace helps transfer run-up momentum cleanly into the ball and may reduce excessive impact forces travelling up into the knee and lower back.',
        referenceLabel: 'Firm Front-Leg Brace (155°–175°)',
        referencePhotoUrl: '/reference_techniques/front_knee_ffc.jpg',
      };
    case 'lower_back':
      return {
        whatShouldImprove:
          'Keep the spine tall and aligned toward the target stumps through ball release, maintaining controlled lateral trunk inclination (typically 10°–25°).',
        whyItMatters:
          'Limiting extreme sideways trunk lean helps distribute forces more evenly across the core and may help reduce asymmetric stress on the lumbar spine.',
        referenceLabel: 'Balanced Upright Trunk Alignment (10°–25°)',
        referencePhotoUrl: '/reference_techniques/lower_back_release.jpg',
      };
    case 'bowling_elbow':
      return {
        whatShouldImprove:
          'Maintain a smooth, extended bowling arm swing through the release arc (typically 165°–180°) with minimal elbow bend.',
        whyItMatters:
          'A consistent, straight-arm release path supports bowling legality guidelines and may help reduce unnecessary strain on the medial elbow.',
        referenceLabel: 'Extended Bowling Arm Arc (165°–180°)',
        referencePhotoUrl: '/reference_techniques/bowling_elbow_release.jpg',
      };
    case 'bowling_shoulder':
      return {
        whatShouldImprove:
          'Synchronize hip and shoulder alignment during the approach and Front Foot Contact (target 75°–95° alignment) to avoid excessive upper-body counter-rotation.',
        whyItMatters:
          'Coordinated hip-and-shoulder separation helps generate pace smoothly while potentially reducing torsional stress on the shoulder and upper back.',
        referenceLabel: 'Synchronized Shoulder-Hip Alignment (75°–95°)',
        referencePhotoUrl: '/reference_techniques/bowling_shoulder_ffc.jpg',
      };
    case 'landing_ankle':
      return {
        whatShouldImprove:
          'Maintain a crisp, spring-like back foot plant at Back Foot Contact (target back knee 135°–165°) so momentum flows smoothly into the delivery stride.',
        whyItMatters:
          'Avoiding a deep rear-leg collapse preserves forward momentum and may help moderate braking shock on the ankle and landing joints.',
        referenceLabel: 'Crisp Back-Foot Plant & Transition (135°–165°)',
        referencePhotoUrl: '/reference_techniques/landing_ankle_bfc.jpg',
      };
    default:
      return {
        whatShouldImprove:
          'Maintain balanced posture and smooth joint alignment throughout the delivery stride.',
        whyItMatters:
          'Consistent alignment supports efficient energy transfer and may help reduce biomechanical strain.',
        referenceLabel: 'Balanced Delivery Alignment',
        referencePhotoUrl: '/reference_techniques/front_knee_ffc.jpg',
      };
  }
}

export const VisualTechniqueComparison: React.FC<VisualTechniqueComparisonProps> = ({
  analysis,
}) => {
  const origFrameVideoRef = useRef<HTMLVideoElement>(null);

  const indicators = analysis.risk_indicators || [];
  const grouped = useMemo(() => {
    return {
      high: indicators.filter((i) => i.concern_level === 'high'),
      moderate: indicators.filter((i) => i.concern_level === 'moderate'),
      low: indicators.filter((i) => i.concern_level === 'low'),
    };
  }, [indicators]);

  const initialSeverity: SeverityKey =
    grouped.high.length > 0 ? 'high' : grouped.moderate.length > 0 ? 'moderate' : 'low';
  const [selectedSeverity, setSelectedSeverity] = useState<SeverityKey>(initialSeverity);
  const [concernIndex, setConcernIndex] = useState<number>(0);

  const activeList: RiskIndicator[] = grouped[selectedSeverity];
  const safeIndex = activeList.length > 0 ? Math.min(concernIndex, activeList.length - 1) : 0;
  const activeConcern = activeList[safeIndex];

  const fps = analysis.fps && analysis.fps > 0 ? analysis.fps : 30;
  const phaseInfo = useMemo(
    () => getPhaseInfoForRegion(activeConcern?.region || 'front_knee', analysis),
    [activeConcern?.region, analysis]
  );

  const regionGuidance = getCoachingDetailsForRegion(activeConcern?.region || 'front_knee');

  // Seek LEFT video to the exact detected concern phase frame
  useEffect(() => {
    const vid = origFrameVideoRef.current;
    if (!vid || !activeConcern) return;
    const targetSec = Math.max(0, phaseInfo.frameIdx / fps);
    if (vid.readyState >= 1) {
      vid.currentTime = targetSec;
      vid.pause();
    }
  }, [phaseInfo.frameIdx, fps, activeConcern?.region, analysis.original_video_url]);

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

  const matchingPriority = analysis.ai_recommendations?.coaching_priorities?.find((p) =>
    p.title.toLowerCase().includes((activeConcern?.region_title || '').split(' ')[0].toLowerCase())
  );

  const handleSelectSeverity = (lvl: SeverityKey) => {
    setSelectedSeverity(lvl);
    setConcernIndex(0);
  };

  return (
    <section className="mt-12 mb-12">
      {/* Section Header */}
      <div className="mb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-mint-100 text-forest text-xs font-semibold mb-2">
          <Eye className="w-3.5 h-3.5 text-emerald-brand" />
          <span>Biomechanics Side-by-Side Coaching</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-extrabold text-forest tracking-wide">
          VISUAL TECHNIQUE COMPARISON
        </h2>
        <p className="text-slate-secondary text-xs sm:text-sm mt-1">
          Compare your detected bowling movement with the recommended biomechanical position.
        </p>
      </div>

      {/* Severity Category Tabs + Concern Navigation */}
      <div className="bg-white rounded-2xl border border-slate-border p-5 sm:p-6 shadow-card mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-border">
          <div className="flex flex-wrap items-center gap-2">
            {([
              { key: 'high', label: 'High Concern', activeCls: 'bg-red-600 text-white border-red-600', idleCls: 'bg-risk-highBg text-risk-high border-red-200' },
              { key: 'moderate', label: 'Moderate Concern', activeCls: 'bg-amber-600 text-white border-amber-600', idleCls: 'bg-risk-modBg text-risk-mod border-amber-200' },
              { key: 'low', label: 'Low Concern', activeCls: 'bg-emerald-brand text-white border-emerald-brand', idleCls: 'bg-risk-lowBg text-risk-low border-emerald-200' },
            ] as const).map((tab) => {
              const isActive = selectedSeverity === tab.key;
              const count = grouped[tab.key].length;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => handleSelectSeverity(tab.key)}
                  className={`px-4 py-2 rounded-xl border text-xs font-bold transition-all ${
                    isActive ? `${tab.activeCls} shadow-sm` : tab.idleCls
                  }`}
                >
                  {tab.label} ({count})
                </button>
              );
            })}
          </div>

          {activeList.length > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConcernIndex((i) => (i - 1 + activeList.length) % activeList.length)}
                className="p-1.5 rounded-lg border border-slate-border hover:bg-slate-50 text-forest"
                title="Previous concern in category"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-semibold text-slate-secondary">
                {safeIndex + 1} / {activeList.length}
              </span>
              <button
                type="button"
                onClick={() => setConcernIndex((i) => (i + 1) % activeList.length)}
                className="p-1.5 rounded-lg border border-slate-border hover:bg-slate-50 text-forest"
                title="Next concern in category"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Selectable Concerns within the Selected Category */}
        {activeList.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-4">
            {activeList.map((ind, idx) => {
              const pInfo = getPhaseInfoForRegion(ind.region, analysis);
              const isSelected = idx === safeIndex;
              return (
                <button
                  key={ind.region}
                  type="button"
                  onClick={() => setConcernIndex(idx)}
                  className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all ${
                    isSelected
                      ? 'bg-mint-50 border-emerald-brand text-forest shadow-sm'
                      : 'bg-white border-slate-border text-slate-secondary hover:bg-slate-50'
                  }`}
                >
                  {ind.region_title} • {pInfo.phaseLabel} ({(pInfo.frameIdx / fps).toFixed(2)}s)
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Empty State or Side-by-Side Visual Comparison */}
      {!activeConcern ? (
        <div className="bg-white rounded-2xl border border-slate-border p-8 shadow-card text-center">
          <AlertTriangle className="w-7 h-7 text-slate-secondary mx-auto mb-2" />
          <p className="text-sm font-bold text-forest">
            No concerns detected in the {selectedSeverity} severity category
          </p>
          <p className="text-xs text-slate-secondary mt-1">
            Select another severity category above to inspect detected movements and recommended technique references.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-border p-5 sm:p-8 shadow-card space-y-6">
          {/* Two-Image Side-by-Side Comparison (Same Bowler) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* LEFT: Your Detected Position (Actual Extracted Frame — No Skeleton Overlay) */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden">
              <div className="px-4 py-2.5 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-secondary block">
                    Your Detected Position (Actual Video Frame)
                  </span>
                  <span className="text-xs font-bold text-forest">
                    {activeConcern.region_title} • {phaseInfo.phaseLabel}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold text-slate-secondary">
                    {(phaseInfo.frameIdx / fps).toFixed(2)}s (Frame #{phaseInfo.frameIdx})
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      activeConcern.concern_level === 'high'
                        ? 'bg-risk-highBg text-risk-high'
                        : activeConcern.concern_level === 'moderate'
                        ? 'bg-risk-modBg text-risk-mod'
                        : 'bg-risk-lowBg text-risk-low'
                    }`}
                  >
                    {activeConcern.concern_level}
                  </span>
                </div>
              </div>

              <div className="relative aspect-video bg-slate-950 overflow-hidden">
                <video
                  ref={origFrameVideoRef}
                  src={analysis.original_video_url}
                  muted
                  playsInline
                  preload="auto"
                  onLoadedMetadata={(e) => {
                    const vid = e.currentTarget;
                    vid.currentTime = Math.max(0, phaseInfo.frameIdx / fps);
                    vid.pause();
                  }}
                  className="w-full h-full object-contain pointer-events-none"
                />
              </div>
            </div>

            {/* RIGHT: AI-Generated Corrected Technique Reference (Matched Blue Kit & White Shoes) */}
            <div className="rounded-2xl border border-emerald-200 bg-mint-50/30 overflow-hidden">
              <div className="px-4 py-2.5 bg-mint-50 border-b border-mint-200 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-brand flex items-center gap-1">
                    <Compass className="w-3 h-3" />
                    AI-Generated Corrected Technique Reference
                  </span>
                  <span className="text-xs font-bold text-forest">
                    {activeConcern.region_title} • {phaseInfo.phaseLabel}
                  </span>
                </div>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white border border-mint-200 text-slate-secondary">
                  Illustrative Reference
                </span>
              </div>

              <div className="relative aspect-video bg-slate-950 overflow-hidden">
                <img
                  src={regionGuidance.referencePhotoUrl}
                  alt={`AI-Generated Corrected Technique Reference for ${activeConcern.region_title}`}
                  className="w-full h-full object-contain"
                />
                <div className="absolute bottom-2 left-2 right-2 px-3 py-1.5 rounded-lg bg-slate-900/75 text-white text-[11px] font-medium backdrop-blur-sm text-center">
                  {regionGuidance.referenceLabel} • {phaseInfo.phaseLabel}
                </div>
              </div>
            </div>
          </div>

          {/* Explanations Underneath Each Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <h4 className="text-xs font-bold uppercase tracking-wider text-forest mb-1.5">
                What Was Detected
              </h4>
              <p className="text-xs sm:text-sm text-slate-main leading-relaxed">
                <strong>
                  {activeConcern.observed_metric}:{' '}
                  {isMeasurementReliable ? activeConcern.measured_value : 'Measurement unavailable'}
                </strong>{' '}
                (Recommended: {activeConcern.recommended_range}). {activeConcern.explanation}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-mint-50/70 border border-mint-200">
              <h4 className="text-xs font-bold uppercase tracking-wider text-forest mb-1.5">
                What Should Improve
              </h4>
              <p className="text-xs sm:text-sm text-slate-main leading-relaxed">
                {regionGuidance.whatShouldImprove}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <h4 className="text-xs font-bold uppercase tracking-wider text-forest mb-1.5">
                Why This Improvement Matters
              </h4>
              <p className="text-xs sm:text-sm text-slate-main leading-relaxed">
                {regionGuidance.whyItMatters}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-mint-50 border border-mint-200 flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-brand flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-forest mb-1">
                  Practice Recommendation
                </h4>
                <p className="text-xs sm:text-sm text-forest leading-relaxed">
                  {activeConcern.coaching_tip}
                  {matchingPriority?.drill_suggestion ? ` ${matchingPriority.drill_suggestion}` : ''}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
