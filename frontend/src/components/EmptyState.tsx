import React from 'react';
import { Link } from 'react-router-dom';
import { Video, ArrowRight, PlayCircle } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  description?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = "No Video Analysis Completed Yet",
  description = "To view detailed movement screening, joint measurements, and AI coaching recommendations, please upload and analyze your bowling video first."
}) => {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full bg-white rounded-2xl border border-slate-border p-8 text-center shadow-card">
        <div className="w-16 h-16 rounded-2xl bg-mint-100 text-emerald-brand flex items-center justify-center mx-auto mb-5 shadow-soft">
          <Video className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-heading font-bold text-forest mb-2">
          {title}
        </h3>
        <p className="text-sm text-slate-secondary leading-relaxed mb-6">
          {description}
        </p>
        <Link
          to="/video-analysis"
          className="inline-flex items-center justify-center gap-2 w-full px-5 py-3 rounded-xl font-medium text-sm bg-emerald-brand hover:bg-emerald-hover text-white shadow-soft transition-all duration-200 hover:shadow-card hover:-translate-y-0.5"
        >
          <PlayCircle className="w-4 h-4" />
          <span>Start Bowling Analysis</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};
