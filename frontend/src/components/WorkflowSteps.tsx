import React from 'react';
import { NavLink } from 'react-router-dom';
import { CheckCircle2, ChevronRight, Video, AlertTriangle, Sparkles, FileText } from 'lucide-react';

interface WorkflowStepsProps {
  currentStep: 'analysis' | 'risk' | 'recommendations' | 'reports';
  hasAnalysis: boolean;
}

export const WorkflowSteps: React.FC<WorkflowStepsProps> = ({ currentStep, hasAnalysis }) => {
  const steps = [
    { id: 'analysis', name: '1. Video Analysis', path: '/video-analysis', icon: Video },
    { id: 'risk', name: '2. Risk Detection', path: '/risk-detection', icon: AlertTriangle },
    { id: 'recommendations', name: '3. AI Recommendations', path: '/ai-recommendations', icon: Sparkles },
    { id: 'reports', name: '4. Summary Report', path: '/reports', icon: FileText },
  ];

  const getStepStatus = (stepId: string) => {
    const order = ['analysis', 'risk', 'recommendations', 'reports'];
    const currentIndex = order.indexOf(currentStep);
    const stepIndex = order.indexOf(stepId);

    if (stepIndex < currentIndex && hasAnalysis) return 'completed';
    if (stepIndex === currentIndex) return 'current';
    return 'upcoming';
  };

  return (
    <div className="bg-white/90 backdrop-blur-sm border-b border-slate-200/80 py-3 px-4 shadow-[0_1px_6px_-2px_rgba(6,78,59,0.05)]">
      <div className="max-w-7xl mx-auto flex items-center justify-between overflow-x-auto no-scrollbar">
        <div className="flex items-center space-x-2 sm:space-x-3 min-w-max">
          {steps.map((step, index) => {
            const status = getStepStatus(step.id);
            const Icon = step.icon;

            return (
              <React.Fragment key={step.id}>
                {index > 0 && <ChevronRight className="w-4 h-4 text-slate-300 flex-shrink-0" />}
                <NavLink
                  to={hasAnalysis || step.id === 'analysis' ? step.path : '#'}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 ${
                    status === 'current'
                      ? 'bg-mint-100 text-forest font-semibold border border-emerald-200/70 shadow-sm'
                      : status === 'completed'
                      ? 'text-emerald-brand hover:bg-mint-50'
                      : 'text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {status === 'completed' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-brand" />
                  ) : (
                    <Icon className={`w-4 h-4 ${status === 'current' ? 'text-emerald-brand' : 'text-slate-400'}`} />
                  )}
                  <span>{step.name}</span>
                </NavLink>
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
};
