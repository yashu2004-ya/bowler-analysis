import React, { useEffect, useMemo, useRef } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  LineChart,
  Line,
  Legend,
} from 'recharts';
import {
  Activity,
  BarChart3,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  User,
  Clock,
  ShieldAlert,
  Gauge,
} from 'lucide-react';
import type { FullAnalysisResult } from '../types';

interface BowlerPerformanceDashboardProps {
  analysis: FullAnalysisResult;
}

function getSeverityColor(level: string): string {
  switch (level?.toLowerCase()) {
    case 'high':
      return '#DC2626';
    case 'moderate':
      return '#D97706';
    default:
      return '#047857';
  }
}

function parseRangeBounds(rangeStr: string | undefined): [number, number] | null {
  if (!rangeStr) return null;
  const matches = rangeStr.match(/\d+(?:\.\d+)?/g);
  if (!matches || matches.length < 2) return null;
  const low = parseFloat(matches[0]);
  const high = parseFloat(matches[1]);
  if (!Number.isFinite(low) || !Number.isFinite(high)) return null;
  return [low, high];
}

function computeStdDev(values: number[]): number | null {
  const valid = values.filter((v) => Number.isFinite(v));
  if (valid.length < 5) return null;
  const mean = valid.reduce((a, b) => a + b, 0) / valid.length;
  const variance = valid.reduce((a, b) => a + (b - mean) ** 2, 0) / valid.length;
  return Math.sqrt(variance);
}

export const BowlerPerformanceDashboard: React.FC<BowlerPerformanceDashboardProps> = ({
  analysis,
}) => {
  const previewVideoRef = useRef<HTMLVideoElement>(null);

  const fps = analysis.fps && analysis.fps > 0 ? analysis.fps : 30;
  const totalFrames = Math.max(1, analysis.total_frames || 1);
  const p = analysis.phases || {};

  const runUpStart = p.run_up_start ?? 0;
  const bfc = p.back_foot_contact ?? Math.floor(totalFrames * 0.4);
  const ffc = p.front_foot_contact ?? Math.floor(totalFrames * 0.55);
  const release = p.ball_release ?? Math.floor(totalFrames * 0.7);
  const followThrough = p.follow_through ?? Math.floor(totalFrames * 0.85);

  // Seek preview video to actual FFC frame of the uploaded bowler
  useEffect(() => {
    const vid = previewVideoRef.current;
    if (!vid) return;
    const sec = Math.max(0, ffc / fps);
    if (vid.readyState >= 1) {
      vid.currentTime = sec;
      vid.pause();
    }
  }, [ffc, fps, analysis.original_video_url]);

  const videoFileName = useMemo(() => {
    const raw = (analysis.original_video_url || '').split('/').pop() || 'Uploaded Video';
    const prefix = `${analysis.analysis_id}_`;
    return decodeURIComponent(raw.startsWith(prefix) ? raw.slice(prefix.length) : raw);
  }, [analysis.original_video_url, analysis.analysis_id]);

  const indicators = analysis.risk_indicators || [];
  const measurements = analysis.key_measurements || [];

  const counts = useMemo(() => {
    const high = indicators.filter((i) => i.concern_level === 'high').length;
    const moderate = indicators.filter((i) => i.concern_level === 'moderate').length;
    const low = indicators.filter((i) => i.concern_level === 'low').length;
    return { high, moderate, low, flaggedTotal: high + moderate };
  }, [indicators]);

  const analysedPhasesCount = useMemo(() => {
    const keys: Array<keyof typeof p> = [
      'run_up_start',
      'back_foot_contact',
      'front_foot_contact',
      'ball_release',
      'follow_through',
    ];
    return keys.filter((k) => p[k] !== undefined && p[k] !== null).length;
  }, [p]);

  const reliableMeasurementsCount = useMemo(
    () =>
      measurements.filter(
        (m) => Number.isFinite(m.value) && m.concern_level !== 'insufficient' && analysis.pose_detection_coverage_pct > 0
      ).length,
    [measurements, analysis.pose_detection_coverage_pct]
  );

  // Chart 1: Bowling Phase Timeline (actual timestamps & phase durations)
  const phaseTimelineData = useMemo(() => {
    const toSec = (f: number) => Number((f / fps).toFixed(2));
    return [
      {
        phase: 'Run-up',
        startSec: toSec(runUpStart),
        durationSec: Math.max(0.01, Number(((bfc - runUpStart) / fps).toFixed(2))),
        frameRange: `${runUpStart}–${bfc}`,
      },
      {
        phase: 'Back-foot Contact',
        startSec: toSec(bfc),
        durationSec: Math.max(0.01, Number(((ffc - bfc) / fps).toFixed(2))),
        frameRange: `${bfc}–${ffc}`,
      },
      {
        phase: 'Front-foot Contact',
        startSec: toSec(ffc),
        durationSec: Math.max(0.01, Number(((release - ffc) / fps).toFixed(2))),
        frameRange: `${ffc}–${release}`,
      },
      {
        phase: 'Ball Release',
        startSec: toSec(release),
        durationSec: Math.max(0.01, Number(((followThrough - release) / fps).toFixed(2))),
        frameRange: `${release}–${followThrough}`,
      },
      {
        phase: 'Follow-through',
        startSec: toSec(followThrough),
        durationSec: Math.max(0.01, Number(((totalFrames - 1 - followThrough) / fps).toFixed(2))),
        frameRange: `${followThrough}–${totalFrames - 1}`,
      },
    ];
  }, [fps, runUpStart, bfc, ffc, release, followThrough, totalFrames]);

  // Chart 2: Biomechanical Measurement Analysis (Observed vs Benchmark Midpoint)
  const measurementChartData = useMemo(() => {
    if (analysis.pose_detection_coverage_pct <= 0) return [];
    return measurements
      .filter((m) => Number.isFinite(m.value) && m.concern_level !== 'insufficient')
      .map((m) => {
        const bounds = parseRangeBounds(m.normal_range);
        const targetMid = bounds ? Number(((bounds[0] + bounds[1]) / 2).toFixed(1)) : null;
        const shortName =
          m.name === 'front_knee_angle'
            ? 'Front Knee'
            : m.name === 'trunk_lean_angle'
            ? 'Trunk/Spine'
            : m.name === 'bowling_elbow_angle'
            ? 'Elbow'
            : m.name === 'shoulder_alignment_angle'
            ? 'Shoulder'
            : m.name === 'back_knee_angle'
            ? 'Landing Ankle'
            : m.display_name;

        return {
          name: shortName,
          fullName: m.display_name,
          observed: Number(m.value.toFixed(1)),
          benchmarkMid: targetMid,
          rangeLabel: m.normal_range,
          concernLevel: m.concern_level,
        };
      });
  }, [measurements, analysis.pose_detection_coverage_pct]);

  // Chart 3: Risk Distribution across body regions
  const riskDistributionData = useMemo(() => {
    return indicators.map((ind) => ({
      name:
        ind.region === 'front_knee'
          ? 'Front Knee'
          : ind.region === 'lower_back'
          ? 'Lower Back'
          : ind.region === 'bowling_elbow'
          ? 'Bowling Elbow'
          : ind.region === 'bowling_shoulder'
          ? 'Shoulders'
          : 'Landing Ankle',
      fullName: ind.region_title,
      scoreImpact: ind.score_impact,
      concernLevel: ind.concern_level,
      measuredValue: ind.measured_value,
      color: getSeverityColor(ind.concern_level),
    }));
  }, [indicators]);

  // Chart 4: Movement Consistency across delivery stride frames
  const consistencyData = useMemo(() => {
    const fk = analysis.joint_angles_timeseries?.front_knee_angle || [];
    const tr = analysis.joint_angles_timeseries?.trunk_lean_angle || [];
    if (fk.length < 5 || tr.length < 5 || analysis.pose_detection_coverage_pct <= 0) {
      return { points: [], fkStd: null, trStd: null };
    }
    const start = Math.max(0, bfc);
    const end = Math.min(fk.length - 1, followThrough);
    const sliceLen = end - start + 1;
    const step = sliceLen > 120 ? Math.ceil(sliceLen / 120) : 1;

    const points: Array<{ timeSec: number; frontKnee: number; trunkLean: number }> = [];
    const fkVals: number[] = [];
    const trVals: number[] = [];

    for (let i = start; i <= end; i += step) {
      const fVal = fk[i];
      const tVal = tr[i];
      if (Number.isFinite(fVal) && Number.isFinite(tVal)) {
        fkVals.push(fVal);
        trVals.push(tVal);
        points.push({
          timeSec: Number((i / fps).toFixed(2)),
          frontKnee: Number(fVal.toFixed(1)),
          trunkLean: Number(tVal.toFixed(1)),
        });
      }
    }

    return {
      points,
      fkStd: computeStdDev(fkVals),
      trStd: computeStdDev(trVals),
    };
  }, [analysis.joint_angles_timeseries, analysis.pose_detection_coverage_pct, bfc, followThrough, fps]);

  // Strengths & Improvements
  const strengths = indicators.filter((i) => i.concern_level === 'low');
  const improvements = indicators.filter((i) => i.concern_level === 'high' || i.concern_level === 'moderate');

  // AI Performance Insights
  const strongestArea = strengths[0];
  const mainConcern = [...improvements].sort((a, b) => (b.score_impact || 0) - (a.score_impact || 0))[0];
  const topPriority = analysis.ai_recommendations?.coaching_priorities?.[0];
  const nextFocus = analysis.ai_recommendations?.next_steps?.[0];

  return (
    <section className="mb-14 space-y-8 pb-10 border-b border-slate-border">
      {/* Section Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-mint-100 text-forest text-xs font-semibold mb-2">
          <BarChart3 className="w-3.5 h-3.5 text-emerald-brand" />
          <span>Session Biomechanics Overview</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-forest">
          Bowler Performance Analytics Dashboard
        </h2>
        <p className="text-slate-secondary text-xs sm:text-sm mt-1">
          Comprehensive biomechanical overview, phase timing, joint measurements, and AI performance insights for the current uploaded video.
        </p>
      </div>

      {/* 1. Bowler Profile & Video Overview */}
      <div className="bg-white rounded-2xl border border-slate-border p-5 sm:p-6 shadow-card">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Extracted Bowler Frame from Uploaded Video */}
          <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-slate-950 overflow-hidden aspect-video relative">
            <video
              ref={previewVideoRef}
              src={analysis.original_video_url}
              muted
              playsInline
              preload="auto"
              onLoadedMetadata={(e) => {
                const vid = e.currentTarget;
                vid.currentTime = Math.max(0, ffc / fps);
                vid.pause();
              }}
              className="w-full h-full object-contain pointer-events-none"
            />
            <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded-md bg-slate-900/80 text-white text-[10px] font-semibold">
              Extracted FFC Frame #{ffc} ({(ffc / fps).toFixed(2)}s)
            </div>
          </div>

          {/* Video & Bowler Metadata */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-slate-secondary">
                <User className="w-3.5 h-3.5 text-emerald-brand" />
                <span>Bowler Profile</span>
              </div>
              <div className="text-sm font-bold text-forest mt-1 truncate">
                {analysis.bowler_name || 'Bowler'}
              </div>
              <div className="text-[11px] text-slate-secondary mt-0.5">
                {analysis.bowling_arm}-Arm Pace{analysis.age ? ` • Age ${analysis.age}` : ''} • {analysis.camera_angle}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-slate-secondary">
                <Clock className="w-3.5 h-3.5 text-emerald-brand" />
                <span>Uploaded Video</span>
              </div>
              <div className="text-sm font-bold text-forest mt-1 truncate" title={videoFileName}>
                {videoFileName}
              </div>
              <div className="text-[11px] text-slate-secondary mt-0.5">
                {analysis.duration_sec}s ({totalFrames} frames @ {fps.toFixed(0)} FPS)
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-mint-50 border border-mint-200 col-span-2 sm:col-span-1">
              <div className="text-[11px] font-bold uppercase text-slate-secondary">
                Session &amp; Date
              </div>
              <div className="text-sm font-bold text-forest mt-1">
                #{analysis.analysis_id} • {analysis.created_at}
              </div>
              <div className="text-[11px] text-slate-secondary mt-0.5">
                {analysedPhasesCount} phases • {counts.flaggedTotal} flagged concern(s)
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Performance Overview KPI Cards (Zero Tier Classifications) */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white rounded-2xl border border-slate-border p-4 shadow-card">
          <span className="text-[11px] font-bold uppercase text-slate-secondary">Risk Screening Score</span>
          <div className="text-2xl font-extrabold text-forest mt-1">
            {analysis.overall_screening_score}<span className="text-xs font-semibold text-slate-secondary"> / 100</span>
          </div>
          <div className="text-xs font-semibold text-emerald-brand mt-1">{analysis.overall_concern_level}</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-border p-4 shadow-card">
          <span className="text-[11px] font-bold uppercase text-slate-secondary">Detected Concerns</span>
          <div className="text-2xl font-extrabold text-forest mt-1">{counts.flaggedTotal}</div>
          <div className="text-[11px] text-slate-secondary mt-1">
            <span className="text-risk-high font-bold">{counts.high} High</span> •{' '}
            <span className="text-risk-mod font-bold">{counts.moderate} Mod</span> •{' '}
            <span className="text-risk-low font-bold">{counts.low} Low</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-border p-4 shadow-card">
          <span className="text-[11px] font-bold uppercase text-slate-secondary">Analysed Phases</span>
          <div className="text-2xl font-extrabold text-forest mt-1">{analysedPhasesCount}</div>
          <div className="text-[11px] text-slate-secondary mt-1">Run-up through Follow-through</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-border p-4 shadow-card">
          <span className="text-[11px] font-bold uppercase text-slate-secondary">Joint Measurements</span>
          <div className="text-2xl font-extrabold text-forest mt-1">
            {reliableMeasurementsCount} <span className="text-xs font-semibold text-slate-secondary">/ {measurements.length}</span>
          </div>
          <div className="text-[11px] text-slate-secondary mt-1">
            Coverage: {analysis.pose_detection_coverage_pct}%
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-border p-4 shadow-card col-span-2 lg:col-span-1">
          <div className="flex items-center gap-1 text-[11px] font-bold uppercase text-slate-secondary">
            <Gauge className="w-3.5 h-3.5 text-slate-400" />
            <span>Bowling Speed</span>
          </div>
          <div className="text-base font-bold text-slate-secondary mt-1.5">Unavailable</div>
          <div className="text-[11px] text-slate-secondary mt-1">Not measured in 2D video</div>
        </div>
      </div>

      {/* 3. Bowling Performance Visualizations (4 Charts) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Bowling Phase Timeline */}
        <div className="bg-white rounded-2xl border border-slate-border p-5 sm:p-6 shadow-card">
          <h3 className="text-sm sm:text-base font-bold text-forest">
            1. Bowling Phase Timeline
          </h3>
          <p className="text-xs text-slate-secondary mb-4">
            Duration (s) and start timestamps across the five analysed bowling phases
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={phaseTimelineData} layout="vertical" margin={{ top: 5, right: 24, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis type="number" unit="s" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis type="category" dataKey="phase" width={115} tick={{ fontSize: 11, fill: '#064E3B', fontWeight: 600 }} />
                <Tooltip
                  formatter={(value: any, _n: any, props: any) => [
                    `${value}s (Start: ${props?.payload?.startSec}s • Frames ${props?.payload?.frameRange})`,
                    'Phase Duration',
                  ]}
                  contentStyle={{ borderRadius: '10px', borderColor: '#E2E8F0', fontSize: '12px' }}
                />
                <Bar dataKey="durationSec" fill="#047857" radius={[0, 6, 6, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Biomechanical Measurement Analysis */}
        <div className="bg-white rounded-2xl border border-slate-border p-5 sm:p-6 shadow-card">
          <h3 className="text-sm sm:text-base font-bold text-forest">
            2. Biomechanical Measurement Analysis
          </h3>
          <p className="text-xs text-slate-secondary mb-4">
            Observed joint angles (°) compared with target benchmark midpoints
          </p>
          {measurementChartData.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={measurementChartData} margin={{ top: 5, right: 16, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 10.5, fill: '#064E3B', fontWeight: 600 }} />
                  <YAxis domain={[0, 180]} unit="°" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip
                    formatter={(value: any, name: any, props: any) => [
                      `${value}° (Target: ${props?.payload?.rangeLabel})`,
                      name === 'observed' ? 'Observed Angle' : 'Benchmark Midpoint',
                    ]}
                    contentStyle={{ borderRadius: '10px', borderColor: '#E2E8F0', fontSize: '12px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="observed" name="Observed (°)" fill="#047857" radius={[4, 4, 0, 0]} barSize={20} />
                  <Bar dataKey="benchmarkMid" name="Benchmark Mid (°)" fill="#94A3B8" radius={[4, 4, 0, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-secondary">
              Biomechanical joint measurements unavailable for this session.
            </div>
          )}
        </div>

        {/* Chart 3: Risk Distribution */}
        <div className="bg-white rounded-2xl border border-slate-border p-5 sm:p-6 shadow-card">
          <h3 className="text-sm sm:text-base font-bold text-forest">
            3. Risk Distribution by Body Region
          </h3>
          <p className="text-xs text-slate-secondary mb-4">
            High, Moderate, and Low concern impact across analysed anatomical regions
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={riskDistributionData} layout="vertical" margin={{ top: 5, right: 24, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis type="number" domain={[0, 30]} tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis type="category" dataKey="name" width={98} tick={{ fontSize: 11, fill: '#064E3B', fontWeight: 600 }} />
                <Tooltip
                  formatter={(value: any, _n: any, props: any) => [
                    `${value} pts (${props?.payload?.concernLevel?.toUpperCase()}) • ${props?.payload?.measuredValue}`,
                    props?.payload?.fullName,
                  ]}
                  contentStyle={{ borderRadius: '10px', borderColor: '#E2E8F0', fontSize: '12px' }}
                />
                <Bar dataKey="scoreImpact" radius={[0, 6, 6, 0]} barSize={20}>
                  {riskDistributionData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Movement Consistency */}
        <div className="bg-white rounded-2xl border border-slate-border p-5 sm:p-6 shadow-card">
          <div className="flex items-start justify-between gap-2 mb-4">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-forest">
                4. Movement Consistency Across Delivery Stride
              </h3>
              <p className="text-xs text-slate-secondary">
                Frame-level front knee &amp; trunk angle variation from BFC to Follow-through
              </p>
            </div>
            {consistencyData.fkStd !== null && consistencyData.trStd !== null && (
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-mint-50 border border-mint-200 text-forest">
                Knee SD: ±{consistencyData.fkStd.toFixed(1)}° • Trunk SD: ±{consistencyData.trStd.toFixed(1)}°
              </span>
            )}
          </div>
          {consistencyData.points.length >= 5 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={consistencyData.points} margin={{ top: 5, right: 16, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="timeSec" unit="s" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis domain={[0, 180]} unit="°" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip
                    labelFormatter={(l: any) => `Time: ${l}s`}
                    contentStyle={{ borderRadius: '10px', borderColor: '#E2E8F0', fontSize: '12px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Line type="monotone" dataKey="frontKnee" name="Front Knee (°)" stroke="#047857" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="trunkLean" name="Trunk Lean (°)" stroke="#D97706" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-secondary">
              Insufficient frame-level measurements to evaluate movement consistency.
            </div>
          )}
        </div>
      </div>

      {/* 4. Bowler Strengths & Areas for Improvement */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-border p-6 shadow-card">
          <h3 className="text-sm font-bold uppercase tracking-wider text-forest mb-4 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-brand" />
            <span>Bowler Strengths</span>
          </h3>
          {strengths.length > 0 ? (
            <div className="space-y-3">
              {strengths.map((s) => (
                <div key={s.region} className="p-3.5 rounded-xl bg-mint-50/60 border border-mint-200 text-xs sm:text-sm">
                  <div className="font-bold text-forest">
                    {s.region_title} ({s.measured_value})
                  </div>
                  <p className="text-slate-secondary mt-1">{s.explanation}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-secondary">
              No body regions currently fall within low-concern benchmark ranges for this delivery.
            </p>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-border p-6 shadow-card">
          <h3 className="text-sm font-bold uppercase tracking-wider text-forest mb-4 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-600" />
            <span>Areas for Improvement</span>
          </h3>
          {improvements.length > 0 ? (
            <div className="space-y-3">
              {improvements.map((imp) => (
                <div key={imp.region} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-forest">
                      {imp.region_title} ({imp.measured_value})
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        imp.concern_level === 'high' ? 'bg-risk-highBg text-risk-high' : 'bg-risk-modBg text-risk-mod'
                      }`}
                    >
                      {imp.concern_level}
                    </span>
                  </div>
                  <p className="text-slate-secondary mt-1">{imp.coaching_tip}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-secondary">
              No moderate or high biomechanical concerns were flagged in this session.
            </p>
          )}
        </div>
      </div>

      {/* 5. AI PERFORMANCE INSIGHTS */}
      <div className="bg-white rounded-2xl border border-emerald-200 p-6 sm:p-8 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-slate-border">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-brand">
              <Sparkles className="w-4 h-4" />
              <span>AI PERFORMANCE INSIGHTS</span>
            </div>
            <h3 className="text-lg font-bold text-forest mt-0.5">
              Integrated Technique Interpretation &amp; Training Focus
            </h3>
          </div>
          <span className="text-[11px] font-semibold px-3 py-1 rounded-full bg-mint-50 border border-mint-200 text-forest">
            Measured Evidence + {analysis.ai_recommendations?.source === 'gemini' ? 'Gemini AI' : 'Rule-Based Engine'}
          </span>
        </div>

        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-mint-50/70 border border-mint-200 text-xs sm:text-sm text-forest">
            <span className="font-bold block mb-1">Overall Technique Interpretation (AI-Generated):</span>
            {analysis.ai_recommendations?.summary ||
              'Technique interpretation is unavailable for this session.'}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs sm:text-sm">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[11px] font-bold uppercase text-slate-secondary block">
                Strongest Observed Area (Measured)
              </span>
              <div className="font-bold text-forest mt-1">
                {strongestArea ? `${strongestArea.region_title} (${strongestArea.measured_value})` : 'None in low-concern range'}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[11px] font-bold uppercase text-slate-secondary block">
                Main Biomechanical Concern (Measured)
              </span>
              <div className="font-bold text-forest mt-1">
                {mainConcern ? `${mainConcern.region_title} (${mainConcern.measured_value})` : 'No elevated concerns'}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[11px] font-bold uppercase text-slate-secondary block">
                Top Improvement Priority (AI)
              </span>
              <div className="font-bold text-forest mt-1">
                {topPriority ? topPriority.title : 'Maintain current delivery rhythm'}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[11px] font-bold uppercase text-slate-secondary block">
                Next Training Focus (AI)
              </span>
              <div className="font-medium text-slate-main mt-1">
                {nextFocus || topPriority?.drill_suggestion || 'Continue side-view video monitoring.'}
              </div>
            </div>
          </div>

          {analysis.pose_detection_coverage_pct < 70 && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
              <span>
                Note: Pose landmark coverage was {analysis.pose_detection_coverage_pct}%. Measured angles are shown strictly from available tracked frames.
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
