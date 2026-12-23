import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import type { FullAnalysisResult } from '../types';

interface BiomechanicalRiskChartsProps {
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

export const BiomechanicalRiskCharts: React.FC<BiomechanicalRiskChartsProps> = ({ analysis }) => {
  const fps = analysis.fps && analysis.fps > 0 ? analysis.fps : 30;
  const [hoveredCell, setHoveredCell] = useState<{
    phase: string;
    severity: 'High Concern' | 'Moderate Concern';
    count: number;
    regions: string;
    timestamp: string;
  } | null>(null);

  // Chart 1: Risk Distribution by Body Region (Kept unchanged)
  const regionChartData = useMemo(() => {
    return (analysis.risk_indicators || []).map((ind) => ({
      region: ind.region,
      name: ind.region_title,
      shortName:
        ind.region === 'front_knee'
          ? 'Front Knee'
          : ind.region === 'lower_back'
          ? 'Lower Back'
          : ind.region === 'bowling_elbow'
          ? 'Bowling Elbow'
          : ind.region === 'bowling_shoulder'
          ? 'Shoulders'
          : 'Landing Ankle',
      scoreImpact: ind.score_impact,
      concernLevel: ind.concern_level,
      measuredValue: ind.measured_value,
      color: getSeverityColor(ind.concern_level),
    }));
  }, [analysis.risk_indicators]);

  // Chart 2: Risk Concerns Across Bowling Phases (Severity-by-Phase Heatmap)
  const heatmapPhases = useMemo(() => {
    const phasesOrder = [
      { key: 'run_up_start', label: 'Run-up', regions: [] as string[] },
      { key: 'back_foot_contact', label: 'Back-foot Contact', regions: ['landing_ankle'] },
      { key: 'front_foot_contact', label: 'Front-foot Contact', regions: ['front_knee', 'bowling_shoulder'] },
      { key: 'ball_release', label: 'Ball Release', regions: ['lower_back', 'bowling_elbow'] },
      { key: 'follow_through', label: 'Follow-through', regions: [] as string[] },
    ];

    return phasesOrder.map((ph) => {
      const highFlagged = (analysis.risk_indicators || []).filter(
        (ind) => ph.regions.includes(ind.region) && ind.concern_level === 'high'
      );
      const modFlagged = (analysis.risk_indicators || []).filter(
        (ind) => ph.regions.includes(ind.region) && ind.concern_level === 'moderate'
      );
      const frameIdx = (analysis.phases as Record<string, number | undefined>)?.[ph.key];
      const timestamp = frameIdx !== undefined && frameIdx !== null ? `${(frameIdx / fps).toFixed(2)}s` : 'N/A';

      return {
        phase: ph.label,
        timestamp,
        highCount: highFlagged.length,
        highRegions: highFlagged.map((f) => f.region_title).join(', ') || 'None',
        moderateCount: modFlagged.length,
        moderateRegions: modFlagged.map((f) => f.region_title).join(', ') || 'None',
      };
    });
  }, [analysis.risk_indicators, analysis.phases, fps]);

  const getHighCellClass = (count: number) => {
    if (count >= 2) return 'bg-red-600 text-white border-red-700';
    if (count === 1) return 'bg-red-200 text-red-900 border-red-300';
    return 'bg-slate-50 text-slate-400 border-slate-200';
  };

  const getModerateCellClass = (count: number) => {
    if (count >= 2) return 'bg-amber-500 text-white border-amber-600';
    if (count === 1) return 'bg-amber-200 text-amber-900 border-amber-300';
    return 'bg-slate-50 text-slate-400 border-slate-200';
  };

  return (
    <section className="mb-10">
      <div className="mb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-mint-100 text-forest text-xs font-semibold mb-2">
          <BarChart3 className="w-3.5 h-3.5 text-emerald-brand" />
          <span>Data-Driven Kinematic Analytics</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-extrabold text-forest tracking-wide">
          BIOMECHANICAL RISK VISUALIZATION
        </h2>
        <p className="text-slate-secondary text-xs sm:text-sm mt-1">
          Visual breakdown of body-region risk distribution and phase-wise concern severity for the current analysis session.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Risk Distribution by Body Region (Unchanged) */}
        <div className="bg-white rounded-2xl border border-slate-border p-5 sm:p-6 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-forest">
                1. Risk Distribution by Body Region
              </h3>
              <p className="text-xs text-slate-secondary">
                Existing score impact points by anatomical region (higher = greater concern)
              </p>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-semibold">
              <span className="flex items-center gap-1 text-risk-high">
                <span className="w-2 h-2 rounded-full bg-red-600" /> High
              </span>
              <span className="flex items-center gap-1 text-risk-mod">
                <span className="w-2 h-2 rounded-full bg-amber-600" /> Mod
              </span>
              <span className="flex items-center gap-1 text-risk-low">
                <span className="w-2 h-2 rounded-full bg-emerald-700" /> Low
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={regionChartData}
                layout="vertical"
                margin={{ top: 5, right: 24, left: 10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis
                  type="number"
                  domain={[0, 30]}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  label={{ value: 'Score Impact (pts)', position: 'insideBottom', offset: -2, fontSize: 11, fill: '#64748B' }}
                />
                <YAxis
                  type="category"
                  dataKey="shortName"
                  width={98}
                  tick={{ fontSize: 11, fill: '#064E3B', fontWeight: 600 }}
                />
                <Tooltip
                  formatter={(value: any, _name: any, props: any) => [
                    `${value} pts (${props?.payload?.concernLevel?.toUpperCase()}) • ${props?.payload?.measuredValue}`,
                    props?.payload?.name,
                  ]}
                  contentStyle={{ borderRadius: '10px', borderColor: '#E2E8F0', fontSize: '12px' }}
                />
                <Bar dataKey="scoreImpact" radius={[0, 6, 6, 0]} barSize={20}>
                  {regionChartData.map((entry) => (
                    <Cell key={entry.region} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Risk Concerns Across Bowling Phases (Severity-by-Phase Heatmap) */}
        <div className="bg-white rounded-2xl border border-slate-border p-5 sm:p-6 shadow-card flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-forest">
                  2. Risk Concerns Across Bowling Phases
                </h3>
                <p className="text-xs text-slate-secondary">
                  Severity-by-phase heatmap of detected High and Moderate concerns
                </p>
              </div>
              <div className="flex items-center gap-2 text-[11px] font-semibold">
                <span className="flex items-center gap-1 text-slate-500">
                  <span className="w-2.5 h-2.5 rounded bg-slate-100 border border-slate-300" /> 0
                </span>
                <span className="flex items-center gap-1 text-red-700">
                  <span className="w-2.5 h-2.5 rounded bg-red-200 border border-red-300" /> 1+ High
                </span>
                <span className="flex items-center gap-1 text-amber-700">
                  <span className="w-2.5 h-2.5 rounded bg-amber-200 border border-amber-300" /> 1+ Mod
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <div className="min-w-[420px]">
                {/* Column Headers: 5 Bowling Phases */}
                <div className="grid grid-cols-6 gap-2 mb-2 items-end">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-secondary pb-1">
                    Severity
                  </div>
                  {heatmapPhases.map((ph) => (
                    <div key={ph.phase} className="text-center">
                      <div className="text-[11px] font-bold text-forest leading-tight">
                        {ph.phase}
                      </div>
                      <div className="text-[10px] text-slate-secondary mt-0.5">
                        {ph.timestamp}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Row 1: High Concern */}
                <div className="grid grid-cols-6 gap-2 mb-2 items-center">
                  <div className="text-xs font-bold text-risk-high">High Concern</div>
                  {heatmapPhases.map((ph) => (
                    <div
                      key={`high-${ph.phase}`}
                      onMouseEnter={() =>
                        setHoveredCell({
                          phase: ph.phase,
                          severity: 'High Concern',
                          count: ph.highCount,
                          regions: ph.highRegions,
                          timestamp: ph.timestamp,
                        })
                      }
                      onMouseLeave={() => setHoveredCell(null)}
                      className={`h-16 rounded-xl border flex flex-col items-center justify-center font-bold transition-all cursor-pointer ${getHighCellClass(
                        ph.highCount
                      )}`}
                    >
                      <span className="text-lg leading-none">{ph.highCount}</span>
                      <span className="text-[10px] font-medium mt-1 opacity-85">
                        {ph.highCount === 1 ? 'concern' : 'concerns'}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Row 2: Moderate Concern */}
                <div className="grid grid-cols-6 gap-2 items-center">
                  <div className="text-xs font-bold text-risk-mod">Moderate Concern</div>
                  {heatmapPhases.map((ph) => (
                    <div
                      key={`mod-${ph.phase}`}
                      onMouseEnter={() =>
                        setHoveredCell({
                          phase: ph.phase,
                          severity: 'Moderate Concern',
                          count: ph.moderateCount,
                          regions: ph.moderateRegions,
                          timestamp: ph.timestamp,
                        })
                      }
                      onMouseLeave={() => setHoveredCell(null)}
                      className={`h-16 rounded-xl border flex flex-col items-center justify-center font-bold transition-all cursor-pointer ${getModerateCellClass(
                        ph.moderateCount
                      )}`}
                    >
                      <span className="text-lg leading-none">{ph.moderateCount}</span>
                      <span className="text-[10px] font-medium mt-1 opacity-85">
                        {ph.moderateCount === 1 ? 'concern' : 'concerns'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Heatmap Tooltip Bar */}
          <div className="mt-4 pt-3 border-t border-slate-border min-h-[36px] flex items-center">
            {hoveredCell ? (
              <div className="w-full px-3 py-1.5 rounded-lg bg-slate-900 text-white text-[11px] flex flex-wrap items-center justify-between gap-2">
                <span>
                  <strong>{hoveredCell.phase}</strong> ({hoveredCell.timestamp}) — {hoveredCell.severity}:{' '}
                  <strong>{hoveredCell.count}</strong>
                </span>
                <span>Flagged: {hoveredCell.regions}</span>
              </div>
            ) : (
              <p className="text-[11px] text-slate-secondary">
                Hover over any heatmap cell to inspect flagged body regions and phase timestamp.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
