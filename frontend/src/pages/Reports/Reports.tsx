import React from 'react';
import { useNavigate } from 'react-router-dom';
import { WorkflowSteps } from '../../components/WorkflowSteps';
import { EmptyState } from '../../components/EmptyState';
import { useAnalysis } from '../../context/AnalysisContext';
import {
  FileText,
  Download,
  Share2,
  RotateCcw,
  CheckCircle,
  Clock,
  ShieldCheck,
  Award,
  Layers
} from 'lucide-react';

export const Reports: React.FC = () => {
  const navigate = useNavigate();
  const { currentAnalysis, clearAnalysis } = useAnalysis();

  if (!currentAnalysis || !currentAnalysis.events_confirmed) {
    return (
      <div className="min-h-screen bg-background">
        <WorkflowSteps currentStep="reports" hasAnalysis={!!currentAnalysis?.events_confirmed} />
        <EmptyState
          title="Report Pending Alignment Confirmation"
          description={
            currentAnalysis
              ? "Review and confirm the delivery event alignment in the Video Analysis tab to finalize and generate your complete biomechanics PDF report."
              : "A complete PDF report will be generated automatically once your bowling video is processed and kinematics are calculated."
          }
        />
      </div>
    );
  }

  const pdfUrl = currentAnalysis.pdf_report_url || `/api/v1/reports/${currentAnalysis.analysis_id}.pdf`;

  const handleDownload = () => {
    window.open(pdfUrl, '_blank');
  };

  const handleStartNew = () => {
    clearAnalysis();
    navigate('/video-analysis');
  };

  return (
    <div className="min-h-screen bg-background">
      <WorkflowSteps currentStep="reports" hasAnalysis={true} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-8 border-b border-slate-border gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-mint-100 text-forest text-xs font-semibold mb-2">
              <FileText className="w-3.5 h-3.5 text-emerald-brand" />
              <span>Performance & Biomechanics Report</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-forest">
              Analysis Summary & PDF Export
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleStartNew}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-border bg-white hover:bg-slate-50 text-slate-main text-sm font-medium transition-all"
            >
              <RotateCcw className="w-4 h-4 text-slate-secondary" />
              <span>Start New Analysis</span>
            </button>
            <button
              onClick={handleDownload}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-brand hover:bg-emerald-hover text-white text-sm font-semibold shadow-card transition-all"
            >
              <Download className="w-4 h-4" />
              <span>Download PDF Report</span>
            </button>
          </div>
        </div>

        {/* Clean Report Document Viewer Preview */}
        <div className="max-w-4xl mx-auto bg-white rounded-3xl border border-slate-border shadow-elevated p-8 sm:p-12 mb-12">
          {/* Document Header */}
          <div className="flex flex-col sm:flex-row justify-between pb-8 mb-8 border-b border-slate-200 gap-6">
            <div>
              <div className="text-2xl font-black font-heading tracking-tight text-forest">
                PACE<span className="text-emerald-brand">GUARD</span>
              </div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-brand mt-0.5">
                CRICKET FAST BOWLING BIOMECHANICS & SCREENING REPORT
              </p>
              <p className="text-xs text-slate-secondary mt-1">
                Generated locally using MediaPipe Pose kinematics and sports science heuristics.
              </p>
            </div>

            <div className="text-xs text-slate-secondary space-y-1 sm:text-right">
              <div><strong>Bowler:</strong> {currentAnalysis.bowler_name || 'Bowler'}</div>
              <div><strong>Arm:</strong> {currentAnalysis.bowling_arm}-Arm Pace</div>
              <div><strong>Camera Angle:</strong> {currentAnalysis.camera_angle}</div>
              <div><strong>Session ID:</strong> #{currentAnalysis.analysis_id}</div>
            </div>
          </div>

          {/* Screening Score Banner */}
          <div className="p-6 rounded-2xl bg-mint-50/70 border border-mint-200 mb-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white border border-mint-200 flex flex-col items-center justify-center font-heading font-extrabold text-forest shadow-soft">
                <span className="text-2xl leading-none">{currentAnalysis.overall_screening_score}</span>
                <span className="text-[10px] text-slate-secondary uppercase">/ 100</span>
              </div>
              <div>
                <span className="text-xs uppercase font-bold text-slate-secondary">Overall Screening Grade</span>
                <h3 className="text-lg font-bold text-forest">{currentAnalysis.overall_concern_level}</h3>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs text-slate-main">
              <div className="px-3 py-1.5 rounded-lg bg-white border border-slate-200">
                Coverage: <strong>{currentAnalysis.pose_detection_coverage_pct}%</strong>
              </div>
              <div className="px-3 py-1.5 rounded-lg bg-white border border-slate-200">
                Confidence: <strong>{currentAnalysis.confidence_score_pct}%</strong>
              </div>
            </div>
          </div>

          {/* Section 1: Key Biomechanical Angles */}
          <div className="mb-8">
            <h3 className="text-sm font-bold uppercase tracking-wider text-forest mb-3">
              1. Observed Joint Angles & Normal Thresholds
            </h3>
            <div className="border border-slate-border rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 font-bold text-forest border-b border-slate-border">
                  <tr>
                    <th className="py-2.5 px-4">Joint Metric</th>
                    <th className="py-2.5 px-4">Measured Angle</th>
                    <th className="py-2.5 px-4">Healthy Benchmark</th>
                    <th className="py-2.5 px-4">Phase</th>
                    <th className="py-2.5 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {currentAnalysis.key_measurements.map((km, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="py-2.5 px-4 font-semibold text-forest">{km.display_name}</td>
                      <td className="py-2.5 px-4 font-bold">{km.value.toFixed(1)}°</td>
                      <td className="py-2.5 px-4 text-slate-secondary">{km.normal_range}</td>
                      <td className="py-2.5 px-4 text-slate-secondary">{km.phase}</td>
                      <td className="py-2.5 px-4 capitalize font-semibold text-emerald-brand">{km.concern_level}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section 2: Flagged Movement Screening */}
          <div className="mb-8">
            <h3 className="text-sm font-bold uppercase tracking-wider text-forest mb-3">
              2. Movement Screening & Safety Flags
            </h3>
            <div className="space-y-3">
              {currentAnalysis.risk_indicators.map((ind, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 text-xs">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-forest text-sm">{ind.region_title}</span>
                    <span className="uppercase font-bold text-slate-secondary">{ind.concern_level} concern</span>
                  </div>
                  <p className="text-slate-main mb-2 leading-relaxed">{ind.explanation}</p>
                  <div className="text-forest font-medium">
                    <strong className="text-emerald-brand">Action: </strong>{ind.coaching_tip}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 3: AI Recommendations */}
          {currentAnalysis.ai_recommendations && (
            <div className="mb-8">
              <h3 className="text-sm font-bold uppercase tracking-wider text-forest mb-3">
                3. Personalized Coaching Recommendations ({currentAnalysis.ai_recommendations.source.toUpperCase()})
              </h3>
              <p className="text-xs text-slate-secondary leading-relaxed mb-4">
                {currentAnalysis.ai_recommendations.summary}
              </p>
              <div className="space-y-3">
                {currentAnalysis.ai_recommendations.coaching_priorities.map((item, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-mint-50/80 border border-mint-200 text-xs text-forest">
                    <div className="font-bold mb-1">[{item.priority} Priority] {item.title}</div>
                    <div className="text-slate-secondary mb-1">{item.description}</div>
                    {item.drill_suggestion && (
                      <div className="text-emerald-brand font-semibold">Suggested Drill: {item.drill_suggestion}</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Medical Disclaimer */}
          <div className="pt-6 border-t border-slate-200 text-[11px] text-slate-secondary leading-relaxed">
            <span className="font-bold text-slate-main">Disclaimer: </span>
            PaceGuard is an educational sports technology tool designed for bowling technique analysis and injury risk screening. It does not provide medical diagnoses or guarantee injury prevention. If experiencing pain or discomfort, consult a qualified sports physician or physiotherapist.
          </div>
        </div>

        {/* Action Bar */}
        <div className="flex justify-center gap-4">
          <button
            onClick={handleDownload}
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl font-bold text-sm bg-emerald-brand hover:bg-emerald-hover text-white shadow-card transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Download Official PDF Report</span>
          </button>
        </div>
      </main>
    </div>
  );
};
