import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { WorkflowSteps } from '../../components/WorkflowSteps';
import { EmptyState } from '../../components/EmptyState';
import { RiskVideoEvidence } from '../../components/RiskVideoEvidence';
import { BiomechanicalRiskCharts } from '../../components/BiomechanicalRiskCharts';
import { useAnalysis } from '../../context/AnalysisContext';
import {
  ShieldAlert,
  ArrowRight,
  Info
} from 'lucide-react';

export const RiskDetection: React.FC = () => {
  const navigate = useNavigate();
  const { currentAnalysis } = useAnalysis();
  const [selectedRegion, setSelectedRegion] = useState<string>('front_knee');

  if (!currentAnalysis || !currentAnalysis.events_confirmed) {
    return (
      <div className="min-h-screen bg-background">
        <WorkflowSteps currentStep="risk" hasAnalysis={!!currentAnalysis?.events_confirmed} />
        <EmptyState
          title="Analysis Pending Confirmation"
          description={
            currentAnalysis
              ? "Your video analysis is ready, but bowling phase alignment has not been confirmed yet. Please review and confirm the delivery events in the Video Analysis tab to view screening results."
              : "Complete a bowling video analysis first so our computer vision pipeline can calculate joint angles and identify potential strain risks."
          }
        />
      </div>
    );
  }

  const score = currentAnalysis.overall_screening_score;
  const concernLevel = currentAnalysis.overall_concern_level;

  const scoreColor =
    score >= 80 ? 'text-risk-low bg-risk-lowBg border-emerald-300' :
    score >= 65 ? 'text-risk-mod bg-risk-modBg border-amber-300' :
    'text-risk-high bg-risk-highBg border-red-300';

  const indicators = currentAnalysis.risk_indicators || [];

  const getConcernBadge = (level: string) => {
    switch (level.toLowerCase()) {
      case 'low':
        return <span className="px-2.5 py-1 rounded-full text-xs font-semibold text-risk-low bg-risk-lowBg">Low Concern</span>;
      case 'moderate':
        return <span className="px-2.5 py-1 rounded-full text-xs font-semibold text-risk-mod bg-risk-modBg">Moderate Concern</span>;
      case 'high':
        return <span className="px-2.5 py-1 rounded-full text-xs font-semibold text-risk-high bg-risk-highBg">High Concern</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full text-xs font-semibold text-slate-secondary bg-slate-100">Insufficient Data</span>;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <WorkflowSteps currentStep="risk" hasAnalysis={true} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        {/* Header */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-mint-100 text-forest text-xs font-semibold mb-2">
            <ShieldAlert className="w-3.5 h-3.5 text-emerald-brand" />
            <span>Movement Screening Dashboard</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-forest">
            Injury Risk Screening
          </h1>
          <p className="text-slate-secondary text-sm sm:text-base mt-1 max-w-2xl">
            Objective kinematic screening comparing your bowling angles against transparent sports science research guidelines.
          </p>
        </div>

        {/* Top Summary Banner: Score & Confidence */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Overall Screening Score */}
          <div className="bg-white rounded-2xl border border-slate-border p-6 shadow-card flex items-center gap-5">
            <div className={`w-20 h-20 rounded-2xl flex flex-col items-center justify-center border font-heading font-extrabold ${scoreColor}`}>
              <span className="text-2xl leading-none">{score}</span>
              <span className="text-[10px] uppercase font-bold mt-1">/ 100</span>
            </div>
            <div>
              <span className="text-xs uppercase font-bold tracking-wider text-slate-secondary">Overall Screening Score</span>
              <h3 className="text-lg font-bold text-forest mt-0.5">{concernLevel}</h3>
              <p className="text-xs text-slate-secondary mt-1">
                Higher scores indicate movement patterns within standard healthy ranges.
              </p>
            </div>
          </div>

          {/* Biomechanical Confidence */}
          <div className="bg-white rounded-2xl border border-slate-border p-6 shadow-card flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-bold tracking-wider text-slate-secondary">Pose Tracking Confidence</span>
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-mint-100 text-forest">
                {currentAnalysis.confidence_score_pct}% Reliability
              </span>
            </div>
            <div className="my-2">
              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-emerald-brand h-full rounded-full"
                  style={{ width: `${currentAnalysis.confidence_score_pct}%` }}
                />
              </div>
            </div>
            <p className="text-xs text-slate-secondary">
              Landmark visibility was maintained across {currentAnalysis.pose_detection_coverage_pct}% of delivery frames.
            </p>
          </div>

          {/* Quick Guidance Alert */}
          <div className="bg-mint-50/80 rounded-2xl border border-mint-200 p-6 shadow-card flex flex-col justify-between">
            <div className="flex items-center gap-2 text-forest font-bold text-sm">
              <Info className="w-4 h-4 text-emerald-brand" />
              <span>Transparent Prototype Screening</span>
            </div>
            <p className="text-xs text-slate-secondary leading-relaxed mt-2">
              This screening provides educational biomechanical indicators. It does not replace clinical evaluation by a medical doctor or sports physiotherapist.
            </p>
          </div>
        </div>

        {/* Concern-Based Video Evidence, Slow-Motion & Landmark Auto-Zoom */}
        <RiskVideoEvidence
          analysis={currentAnalysis}
          selectedRegion={selectedRegion}
          onSelectRegion={setSelectedRegion}
        />

        {/* Section 1: Biomechanical Risk Visualization */}
        <BiomechanicalRiskCharts analysis={currentAnalysis} />

        {/* Phase-wise Breakdown Table (Original Overall Summary) */}
        <div className="bg-white rounded-2xl border border-slate-border p-6 sm:p-8 shadow-card mb-8">
          <h3 className="text-base font-bold text-forest mb-4">
            Phase-wise Movement Risk Summary
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold text-forest uppercase tracking-wider border-b border-slate-border">
                <tr>
                  <th className="py-3 px-4">Body Region</th>
                  <th className="py-3 px-4">Kinematic Metric</th>
                  <th className="py-3 px-4">Measured Value</th>
                  <th className="py-3 px-4">Target Benchmark</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-main text-xs sm:text-sm">
                {indicators.map((ind) => (
                  <tr key={ind.region} className="hover:bg-slate-50/50">
                    <td className="py-3.5 px-4 font-semibold text-forest">{ind.region_title}</td>
                    <td className="py-3.5 px-4 text-slate-secondary">{ind.observed_metric}</td>
                    <td className="py-3.5 px-4 font-bold">{ind.measured_value}</td>
                    <td className="py-3.5 px-4 text-emerald-brand font-medium">{ind.recommended_range}</td>
                    <td className="py-3.5 px-4">{getConcernBadge(ind.concern_level)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* AI Recommendations */}
        <div className="flex justify-end">
          <button
            onClick={() => navigate('/ai-recommendations')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm bg-emerald-brand hover:bg-emerald-hover text-white shadow-soft transition-all"
          >
            <span>Get AI Recommendations</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </main>
    </div>
  );
};
