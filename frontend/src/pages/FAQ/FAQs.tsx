import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, Search, ShieldCheck } from 'lucide-react';

interface FAQItem {
  q: string;
  a: string;
  category: string;
}

export const FAQs: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [openIndices, setOpenIndices] = useState<number[]>([0]);

  const faqs: FAQItem[] = [
    {
      category: 'Getting Started',
      q: 'What is PaceGuard?',
      a: 'PaceGuard is an AI-powered cricket fast bowling analysis platform. It uses computer vision to track your body movements during delivery, detect potential injury risks, and provide plain-English coaching drills.'
    },
    {
      category: 'Getting Started',
      q: 'Do I need to create an account or sign up?',
      a: 'No. PaceGuard is completely open to test immediately without account creation, passwords, or payment. Simply upload a video and begin your analysis.'
    },
    {
      category: 'Video Analysis',
      q: 'What type of video should I upload for best results?',
      a: 'Record a side-on view of the bowling delivery from approximately 8 to 10 metres away at waist height. Ensure the bowler’s entire body—from head to foot—is visible throughout the run-up, landing, and follow-through.'
    },
    {
      category: 'Video Analysis',
      q: 'Which video formats are supported?',
      a: 'PaceGuard supports MP4, MOV, and AVI formats up to 150MB in file size and up to 60 seconds in duration.'
    },
    {
      category: 'Video Analysis',
      q: 'Can PaceGuard analyse left-handed bowlers?',
      a: 'Yes. Simply select "Left-Arm Pace" in the delivery details form before starting the analysis. The algorithm adjusts knee brace and bowling arm calculations accordingly.'
    },
    {
      category: 'Risk Detection',
      q: 'What does the 0 to 100 screening score mean?',
      a: 'The screening score is an educational benchmark where 100 represents movement patterns completely within standard sports science ranges. Deductions occur when angles (such as front knee flexion or lateral trunk tilt) exceed safe screening thresholds.'
    },
    {
      category: 'Risk Detection',
      q: 'Can PaceGuard diagnose an actual injury?',
      a: 'No. PaceGuard screens for potentially risky movement mechanics; it does not diagnose medical injuries, stress fractures, or joint pathology. If experiencing pain, consult a qualified sports doctor or physiotherapist.'
    },
    {
      category: 'AI Recommendations',
      q: 'How does PaceGuard generate coaching recommendations?',
      a: 'PaceGuard passes your objective joint angles and screening flags to Google Gemini (or a built-in rule fallback) using structured prompts. The AI generates specific technical drills to improve posture and landing mechanics.'
    },
    {
      category: 'Reports and Privacy',
      q: 'Can I download and share my analysis report?',
      a: 'Yes. Every analysis session automatically produces a professional light-themed PDF report that you can preview, download, and share with your cricket coach.'
    },
    {
      category: 'Reports and Privacy',
      q: 'Is my bowling video stored or shared publicly?',
      a: 'No. All videos are processed locally on your server and stored only in your local project folder. You can delete your analysis session at any time.'
    }
  ];

  const categories = ['All', 'Getting Started', 'Video Analysis', 'Risk Detection', 'AI Recommendations', 'Reports and Privacy'];

  const filteredFaqs = activeCategory === 'All'
    ? faqs
    : faqs.filter((f) => f.category === activeCategory);

  const toggleIndex = (idx: number) => {
    if (openIndices.includes(idx)) {
      setOpenIndices(openIndices.filter((i) => i !== idx));
    } else {
      setOpenIndices([...openIndices, idx]);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-mint-100 text-forest text-xs font-semibold mb-3">
            <HelpCircle className="w-3.5 h-3.5 text-emerald-brand" />
            <span>Support & Guidance</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-forest tracking-tight">
            Frequently Asked Questions
          </h1>
          <p className="text-slate-secondary text-sm sm:text-base mt-2">
            Simple, transparent answers about how PaceGuard analyses bowling mechanics.
          </p>
        </div>

        {/* Category Pills */}
        <div className="flex items-center justify-center flex-wrap gap-2 mb-8">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                activeCategory === cat
                  ? 'bg-emerald-brand text-white shadow-soft'
                  : 'bg-white text-slate-secondary border border-slate-border hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Accordion List */}
        <div className="space-y-3">
          {filteredFaqs.map((faq, idx) => {
            const isOpen = openIndices.includes(idx);
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-slate-border overflow-hidden transition-all shadow-soft"
              >
                <button
                  onClick={() => toggleIndex(idx)}
                  className="w-full flex items-center justify-between p-5 text-left font-bold text-forest text-sm sm:text-base focus:outline-none hover:bg-slate-50/50"
                >
                  <span className="pr-4">{faq.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-5 h-5 text-emerald-brand flex-shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-slate-400 flex-shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-secondary leading-relaxed border-t border-slate-100 bg-mint-50/20">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Help footer banner */}
        <div className="mt-12 p-6 rounded-2xl bg-white border border-slate-border shadow-card text-center text-xs text-slate-secondary">
          <p className="font-semibold text-slate-main text-sm mb-1">
            Still have questions about your delivery?
          </p>
          <p>
            You can use our interactive AI question assistant on the AI Recommendations page after processing your delivery.
          </p>
        </div>
      </main>
    </div>
  );
};
