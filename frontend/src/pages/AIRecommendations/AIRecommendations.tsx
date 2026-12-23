import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { WorkflowSteps } from '../../components/WorkflowSteps';
import { EmptyState } from '../../components/EmptyState';
import { VisualTechniqueComparison } from '../../components/VisualTechniqueComparison';
import { useAnalysis } from '../../context/AnalysisContext';
import { askAnalysisQuestion } from '../../services/api';
import {
  Sparkles,
  Bot,
  ArrowRight,
  Send,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Award,
  Zap,
  Target
} from 'lucide-react';

export const AIRecommendations: React.FC = () => {
  const navigate = useNavigate();
  const { currentAnalysis } = useAnalysis();

  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [chatLog, setChatLog] = useState<Array<{ q: string; a: string; source: string }>>([]);

  if (!currentAnalysis || !currentAnalysis.events_confirmed) {
    return (
      <div className="min-h-screen bg-background">
        <WorkflowSteps currentStep="recommendations" hasAnalysis={!!currentAnalysis?.events_confirmed} />
        <EmptyState
          title="Coaching Recommendations Pending"
          description={
            currentAnalysis
              ? "Please confirm your bowling phase alignment in the Video Analysis tab. Once confirmed, personalised AI coaching drills and biomechanical feedback will be displayed here."
              : "Please analyze a video first. Once completed and confirmed, Gemini AI generates tailored bowling technique suggestions and corrective drills."
          }
        />
      </div>
    );
  }

  const aiData = currentAnalysis.ai_recommendations;

  const handleAskQuestion = async (customQ?: string) => {
    const q = customQ || question;
    if (!q.trim() || asking) return;

    setAsking(true);
    try {
      const res = await askAnalysisQuestion(currentAnalysis.analysis_id, q);
      setChatLog((prev) => [...prev, { q, a: res.answer, source: res.source }]);
      setQuestion('');
    } catch (err) {
      setChatLog((prev) => [
        ...prev,
        {
          q,
          a: 'Could not reach AI coaching assistant right now. Focus on keeping your upper body tall and maintaining a firm lead foot brace.',
          source: 'local'
        }
      ]);
    } finally {
      setAsking(false);
    }
  };

  const sampleQuestions = [
    "Why was my knee movement flagged?",
    "How can I improve my landing technique?",
    "What should I discuss with my coach?",
    "How can I record a better video next time?"
  ];

  return (
    <div className="min-h-screen bg-background">
      <WorkflowSteps currentStep="recommendations" hasAnalysis={true} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        {/* Header */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-mint-100 text-forest text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-emerald-brand" />
            <span>Generative AI Coaching Interface</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-forest">
            Personalised AI Recommendations
          </h1>
          <p className="text-slate-secondary text-sm sm:text-base mt-1 max-w-2xl">
            Practical, easy-to-understand bowling coaching tips and drills synthesized from your biomechanical tracking results.
          </p>
        </div>

        {/* AI Source Banner */}
        <div className="mb-8 p-4 rounded-2xl bg-white border border-slate-border shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-mint-100 text-emerald-brand flex items-center justify-center flex-shrink-0">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-secondary uppercase">
                Intelligence Engine
              </div>
              <div className="text-sm font-bold text-forest">
                {aiData?.source === 'gemini' ? 'Google Gemini 2.5 Flash Sports Biomechanics' : 'PaceGuard Biomechanical Rule Engine (Standard Fallback)'}
              </div>
            </div>
          </div>
          <span className="text-xs px-3 py-1 rounded-full bg-mint-100 text-forest font-semibold self-start sm:self-auto">
            Verified Non-Diagnostic Coaching
          </span>
        </div>

        {/* Summary Card */}
        {aiData?.summary && (
          <div className="mb-8 p-6 rounded-2xl bg-mint-50/70 border border-mint-200 shadow-soft">
            <h3 className="text-sm font-bold uppercase tracking-wider text-forest mb-2">
              Delivery Executive Summary
            </h3>
            <p className="text-base text-slate-main leading-relaxed font-medium">
              {aiData.summary}
            </p>
          </div>
        )}

        {/* Two-Column Grid: Coaching Priorities + Contextual AI Chat */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
          {/* Left: Coaching Priorities List */}
          <div className="lg:col-span-7 space-y-6">
            <h3 className="text-lg font-bold text-forest flex items-center gap-2">
              <Target className="w-5 h-5 text-emerald-brand" />
              <span>Priority Coaching Action Items</span>
            </h3>

            {aiData?.coaching_priorities?.map((prio, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-slate-border p-6 shadow-card transition-all hover:shadow-elevated"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-secondary">
                    {prio.category}
                  </span>
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                      prio.priority === 'High' ? 'bg-risk-highBg text-risk-high' :
                      prio.priority === 'Medium' ? 'bg-risk-modBg text-risk-mod' :
                      'bg-risk-lowBg text-risk-low'
                    }`}
                  >
                    {prio.priority} Priority
                  </span>
                </div>

                <h4 className="text-base font-bold text-forest mb-2">
                  {prio.title}
                </h4>

                <p className="text-xs sm:text-sm text-slate-secondary leading-relaxed mb-4">
                  {prio.description}
                </p>

                {prio.drill_suggestion && (
                  <div className="p-3.5 rounded-xl bg-mint-50 border border-mint-200 text-xs text-forest">
                    <strong className="text-emerald-brand block mb-1">Recommended Training Drill:</strong>
                    {prio.drill_suggestion}
                  </div>
                )}
              </div>
            ))}

            {/* Next Steps List */}
            {aiData?.next_steps && (
              <div className="bg-white rounded-2xl border border-slate-border p-6 shadow-card">
                <h4 className="text-sm font-bold text-forest mb-3">
                  Suggested Actionable Next Steps
                </h4>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-main">
                  {aiData.next_steps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-brand flex-shrink-0 mt-0.5" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right: Contextual AI Assistant (Q&A Interface) */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="bg-white rounded-2xl border border-slate-border p-6 shadow-card flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Bot className="w-5 h-5 text-emerald-brand" />
                  <h3 className="font-bold text-forest text-base">
                    Ask PaceGuard AI
                  </h3>
                </div>
                <p className="text-xs text-slate-secondary mb-4 leading-relaxed">
                  Have questions about your front knee brace, lateral trunk tilt, or how to explain these frames to your coach?
                </p>

                {/* Suggested Questions Pills */}
                <div className="space-y-2 mb-4">
                  <span className="text-[11px] font-bold text-slate-secondary uppercase">
                    Suggested Questions
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {sampleQuestions.map((sq, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleAskQuestion(sq)}
                        className="text-xs px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-main hover:bg-mint-50 hover:text-forest transition-colors text-left"
                      >
                        {sq}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Chat Log */}
                <div className="space-y-3 max-h-72 overflow-y-auto mb-4 pr-1">
                  {chatLog.map((item, idx) => (
                    <div key={idx} className="space-y-1.5 text-xs">
                      <div className="p-3 rounded-xl bg-slate-100 text-slate-main font-medium ml-4">
                        <strong>You:</strong> {item.q}
                      </div>
                      <div className="p-3 rounded-xl bg-mint-50 border border-mint-200 text-forest mr-4">
                        <strong className="text-emerald-brand">PaceGuard AI:</strong> {item.a}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Chat Input Field */}
              <div className="pt-3 border-t border-slate-border">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAskQuestion()}
                    placeholder="Type a bowling question..."
                    disabled={asking}
                    className="flex-1 px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-brand/20 focus:border-emerald-brand"
                  />
                  <button
                    onClick={() => handleAskQuestion()}
                    disabled={!question.trim() || asking}
                    className="p-2.5 rounded-xl bg-emerald-brand hover:bg-emerald-hover text-white transition-all disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Forward to Dashboard Button */}
        <div className="flex justify-end">
          <button
            onClick={() => navigate('/dashboard')}
            className="inline-flex items-center gap-2 px-7 py-3 rounded-xl font-semibold text-sm bg-emerald-brand hover:bg-emerald-hover text-white shadow-card transition-all"
          >
            <span>Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Visual Risk vs Correct Technique Comparison */}
        <VisualTechniqueComparison analysis={currentAnalysis} />
      </main>
    </div>
  );
};
