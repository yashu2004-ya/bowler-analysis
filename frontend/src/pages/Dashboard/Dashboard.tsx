import React from 'react';
import { useNavigate } from 'react-router-dom';
import { WorkflowSteps } from '../../components/WorkflowSteps';
import { EmptyState } from '../../components/EmptyState';
import { BowlerPerformanceDashboard } from '../../components/BowlerPerformanceDashboard';
import { useAnalysis } from '../../context/AnalysisContext';
import { ArrowLeft, ArrowRight, FileText } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { currentAnalysis } = useAnalysis();

  if (!currentAnalysis || !currentAnalysis.events_confirmed) {
    return (
      <div className="min-h-screen bg-background">
        <WorkflowSteps currentStep="recommendations" hasAnalysis={!!currentAnalysis?.events_confirmed} />
        <EmptyState
          title="Performance Dashboard Pending Confirmation"
          description={
            currentAnalysis
              ? 'Please confirm your bowling phase alignment in the Video Analysis tab. Once confirmed, your Bowler Performance Analytics Dashboard will be displayed here.'
              : 'Please analyze a bowling video first to view the Bowler Performance Analytics Dashboard.'
          }
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <WorkflowSteps currentStep="recommendations" hasAnalysis={true} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <BowlerPerformanceDashboard analysis={currentAnalysis} />

        {/* Navigation: Back to AI Recommendations | Forward to Reports */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
          <button
            type="button"
            onClick={() => navigate('/ai-recommendations')}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-border bg-white hover:bg-slate-50 text-forest text-sm font-semibold transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to AI Recommendations</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/reports')}
            className="inline-flex items-center gap-2 px-7 py-3 rounded-xl font-semibold text-sm bg-emerald-brand hover:bg-emerald-hover text-white shadow-card transition-all"
          >
            <FileText className="w-4 h-4" />
            <span>Reports</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </main>
    </div>
  );
};
