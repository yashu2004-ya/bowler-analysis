import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Activity,
  Cpu,
  Users,
  Target,
  ArrowRight,
  Sparkles,
  AlertCircle,
  Award
} from 'lucide-react';

export const About: React.FC = () => {
  return (
    <div className="min-h-screen bg-background">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        {/* Header */}
        <div className="max-w-3xl mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-mint-100 text-forest text-xs font-semibold mb-3">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-brand" />
            <span>Mission & Technology</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-forest tracking-tight">
            About PaceGuard
          </h1>
          <p className="text-slate-secondary text-base sm:text-lg mt-3 leading-relaxed">
            PaceGuard is built on a simple premise: protect fast bowlers’ bodies while elevating their technique through accessible sports science and intelligent computer vision.
          </p>
        </div>

        {/* Section 1: The Fast Bowler's Dilemma */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-16 pb-16 border-b border-slate-border">
          <div className="space-y-4">
            <span className="text-xs uppercase font-bold tracking-wider text-emerald-brand">
              The Physical Challenge
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-forest">
              Why Fast Bowling Demands Modern Biomechanical Screening
            </h2>
            <p className="text-sm text-slate-secondary leading-relaxed">
              Cricket fast bowling imposes extreme forces on the human musculoskeletal system. Ground reaction forces at front foot contact frequently peak between 8 to 9 times body weight, while the lower spine undergoes rapid simultaneous extension, lateral flexion, and counter-rotation.
            </p>
            <p className="text-sm text-slate-secondary leading-relaxed">
              Without objective measurement, developing bowlers frequently adopt high-risk compensatory habits—such as collapsing lead knees or extreme lateral spine tilts—that heighten lumbar stress fractures and joint wear.
            </p>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-slate-border shadow-card space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-risk-highBg text-risk-high flex items-center justify-center font-bold">
                8-9x
              </div>
              <div>
                <h4 className="text-sm font-bold text-forest">Ground Reaction Impact</h4>
                <p className="text-xs text-slate-secondary">Force transmitted through front leg upon landing</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-risk-modBg text-risk-mod flex items-center justify-center font-bold">
                15°
              </div>
              <div>
                <h4 className="text-sm font-bold text-forest">ICC Elbow Flexion Rule</h4>
                <p className="text-xs text-slate-secondary">Allowable arm bend threshold from horizontal to release</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-mint-100 text-forest flex items-center justify-center font-bold">
                160°+
              </div>
              <div>
                <h4 className="text-sm font-bold text-forest">Optimal Lead Knee Brace</h4>
                <p className="text-xs text-slate-secondary">Ensures efficient rotational energy transfer into the delivery</p>
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Technology Stack & Pipeline */}
        <div className="mb-16 pb-16 border-b border-slate-border">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs uppercase font-bold tracking-wider text-emerald-brand">
              Engineering Architecture
            </span>
            <h2 className="text-3xl font-bold text-forest mt-1">
              How PaceGuard Works Behind the Scenes
            </h2>
            <p className="text-sm text-slate-secondary mt-2">
              Combining on-device computer vision with Google Gemini intelligence to deliver instant coaching value.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-2xl border border-slate-border shadow-soft">
              <div className="w-12 h-12 rounded-xl bg-mint-100 text-emerald-brand flex items-center justify-center mb-4">
                <Activity className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-forest mb-2">MediaPipe Pose Kinematics</h3>
              <p className="text-xs text-slate-secondary leading-relaxed">
                Tracks 33 anatomical landmarks frame-by-frame. Calculates 3D angles for front knee flexion, back knee absorption, elbow extension, and lateral spine tilt.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-border shadow-soft">
              <div className="w-12 h-12 rounded-xl bg-mint-100 text-emerald-brand flex items-center justify-center mb-4">
                <Cpu className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-forest mb-2">Transparent Risk Screening Engine</h3>
              <p className="text-xs text-slate-secondary leading-relaxed">
                Applies published biomechanics thresholds. Replaces black-box guessing with clear deductions, scoring rules, and evidence key frames.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-border shadow-soft">
              <div className="w-12 h-12 rounded-xl bg-mint-100 text-emerald-brand flex items-center justify-center mb-4">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-forest mb-2">Google Gemini Coaching AI</h3>
              <p className="text-xs text-slate-secondary leading-relaxed">
                Translates scientific numbers into supportive, plain-English coaching recommendations and specific technical drills for club and academy bowlers.
              </p>
            </div>
          </div>
        </div>

        {/* Section 3: Target Users */}
        <div className="mb-16 pb-16 border-b border-slate-border">
          <h2 className="text-2xl font-bold text-forest mb-6">Who PaceGuard is Built For</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-5 rounded-2xl bg-white border border-slate-border shadow-soft">
              <h3 className="font-bold text-forest text-sm mb-1">Fast Bowlers</h3>
              <p className="text-xs text-slate-secondary leading-relaxed">
                Individually analyze deliveries, check knee brace consistency, and track progress over time.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-slate-border shadow-soft">
              <h3 className="font-bold text-forest text-sm mb-1">Cricket Coaches</h3>
              <p className="text-xs text-slate-secondary leading-relaxed">
                Provide objective data and key frames to back up coaching advice during net sessions.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-slate-border shadow-soft">
              <h3 className="font-bold text-forest text-sm mb-1">Cricket Academies</h3>
              <p className="text-xs text-slate-secondary leading-relaxed">
                Screen young fast bowlers to catch injury-prone movement habits early in their careers.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-slate-border shadow-soft">
              <h3 className="font-bold text-forest text-sm mb-1">Sports Analysts</h3>
              <p className="text-xs text-slate-secondary leading-relaxed">
                Standardized kinematics and phase identification without expensive laboratory mocap rigs.
              </p>
            </div>
          </div>
        </div>

        {/* Limitations & Transparency */}
        <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-secondary leading-relaxed space-y-2">
          <div className="flex items-center gap-2 font-bold text-slate-main text-sm">
            <AlertCircle className="w-4 h-4 text-emerald-brand" />
            <span>Important Product Limitations & Transparency</span>
          </div>
          <p>
            PaceGuard is an educational sports technology tool designed for movement screening and technique awareness. It is not an approved medical device. Monocular 2D smartphone video cannot replicate 16-camera 3D optical motion capture laboratories with force plates. Ball release point and 3D rotational measurements are estimates based on pose tracking confidence.
          </p>
        </div>
      </main>
    </div>
  );
};
