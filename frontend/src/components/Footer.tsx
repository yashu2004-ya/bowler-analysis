import React from 'react';
import { Link } from 'react-router-dom';
import { PaceGuardLogo } from './PaceGuardLogo';
import { ShieldCheck, Activity, Award, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white border-t border-slate-border mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Col 1: Brand & Purpose */}
          <div className="md:col-span-2 space-y-4">
            <PaceGuardLogo size="lg" />
            <p className="text-sm text-slate-secondary leading-relaxed max-w-md pt-2">
              PaceGuard is an AI-powered cricket fast bowling analysis platform designed to help bowlers, coaches, and academies understand technique, identify risky movement patterns, and protect bowling bodies.
            </p>
            <div className="flex items-center gap-4 text-xs text-[#064E3B] font-medium pt-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-mint-100">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-brand" />
                Injury Screening
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-mint-100">
                <Activity className="w-3.5 h-3.5 text-emerald-brand" />
                Biomechanics AI
              </span>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-forest mb-4">
              Navigation
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-secondary">
              <li>
                <Link to="/" className="hover:text-emerald-brand transition-colors">Home</Link>
              </li>
              <li>
                <Link to="/video-analysis" className="hover:text-emerald-brand transition-colors">Video Analysis</Link>
              </li>
              <li>
                <Link to="/risk-detection" className="hover:text-emerald-brand transition-colors">Risk Detection</Link>
              </li>
              <li>
                <Link to="/ai-recommendations" className="hover:text-emerald-brand transition-colors">AI Recommendations</Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-emerald-brand transition-colors">Dashboard</Link>
              </li>
              <li>
                <Link to="/reports" className="hover:text-emerald-brand transition-colors">PDF Reports</Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Product Info */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-forest mb-4">
              About & Trust
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-secondary">
              <li>
                <Link to="/about" className="hover:text-emerald-brand transition-colors">About PaceGuard</Link>
              </li>
              <li>
                <Link to="/faqs" className="hover:text-emerald-brand transition-colors">Frequently Asked Questions</Link>
              </li>
              <li>
                <span className="text-slate-400">Version 1.0.0 (Research Edition)</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Disclaimer Bar */}
        <div className="mt-12 pt-8 border-t border-slate-border">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-secondary leading-relaxed">
            <span className="font-semibold text-slate-main">Important Medical & Technical Disclaimer: </span>
            PaceGuard is an educational sports technology tool created for bowling technique evaluation and injury risk screening. It does not diagnose medical conditions, provide physical therapy treatment plans, or guarantee injury prevention. If you or your player experience pain, stiffness, or injury symptoms, consult a licensed sports medicine physician or sports physiotherapist.
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-slate-secondary mt-6">
            <p>© {new Date().getFullYear()} PaceGuard Sports Technologies. All rights reserved.</p>
            <p className="mt-2 sm:mt-0 font-medium text-emerald-brand">
              Bowl Better. Stay Strong.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};
