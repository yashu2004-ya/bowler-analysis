import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ShieldCheck,
  Activity,
  PlayCircle,
  Sparkles,
  FileCheck2,
  CheckCircle,
  HelpCircle,
  Layers,
  ChevronRight,
  TrendingUp,
  Award
} from 'lucide-react';

export const Home: React.FC = () => {
  const steps = [
    { num: '01', title: 'Upload Video', desc: 'Record a steady side-on cricket bowling delivery on any camera or phone.' },
    { num: '02', title: 'Analyse Movement', desc: 'Computer vision identifies body joints and tracks angles through every frame.' },
    { num: '03', title: 'Detect Risks', desc: 'Screening algorithms flag potential strain patterns on knee, back, and arm.' },
    { num: '04', title: 'Get AI Advice', desc: 'Personalized generative AI coaching translates metrics into actionable drills.' },
    { num: '05', title: 'Download Report', desc: 'Export a professional PDF performance report to review with your coach.' },
  ];

  const phases = [
    { name: '1. Run-up', desc: 'Building linear momentum and setting up a rhythmic approach to the crease.' },
    { name: '2. Back Foot Contact', desc: 'Rear foot plants and absorbs impact while trunk extends to initiate delivery.' },
    { name: '3. Front Foot Contact', desc: 'Lead leg braces firmly to convert running momentum into bowling leverage.' },
    { name: '4. Ball Release', desc: 'Bowling arm reaches apex of swing and propels the ball toward the target.' },
    { name: '5. Follow-through', desc: 'Body naturally rotates and decelerates forward to distribute joint forces.' },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-mint-50/50 to-white pg-telemetry-grid pt-12 pb-20 lg:pt-20 lg:pb-28">
        {/* Subtle decorative background circles */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-mint-200/30 rounded-full blur-3xl -z-10 pointer-events-none" />
        <div className="absolute bottom-10 left-10 w-72 h-72 bg-emerald-light/40 rounded-full blur-2xl -z-10 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Column: Headline and Call-to-actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-7 space-y-6 text-left"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-mint-100 border border-emerald-brand/20 text-forest text-xs font-semibold tracking-wide">
                <Sparkles className="w-3.5 h-3.5 text-emerald-brand" />
                <span>Next-Gen Cricket Sports Biomechanics</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-forest leading-[1.12]">
                Bowl Better.<br />
                <span className="text-emerald-brand">Stay Strong.</span>
              </h1>

              <p className="text-xl sm:text-2xl font-medium text-slate-main">
                Understand your bowling. Protect your body.
              </p>

              <p className="text-base sm:text-lg text-slate-secondary leading-relaxed max-w-xl">
                PaceGuard uses computer vision and generative AI to analyse your fast bowling technique, detect risky movement habits, and help bowlers and coaches train smarter.
              </p>

              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                <Link
                  to="/video-analysis"
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl font-semibold text-base bg-gradient-to-r from-emerald-brand to-forest hover:from-emerald-hover hover:to-forest-deep text-white shadow-card transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
                >
                  <span>Start Bowling Analysis</span>
                  <ArrowRight className="w-5 h-5" />
                </Link>

                <a
                  href="#how-it-works"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-medium text-base bg-white hover:bg-mint-50 text-forest border border-slate-border shadow-soft transition-all duration-200"
                >
                  <PlayCircle className="w-5 h-5 text-emerald-brand" />
                  <span>How It Works</span>
                </a>
              </div>

              {/* Trust markers */}
              <div className="pt-6 grid grid-cols-3 gap-4 border-t border-slate-border max-w-lg">
                <div>
                  <div className="text-2xl font-bold font-heading text-forest">5 Phases</div>
                  <div className="text-xs text-slate-secondary mt-0.5">Biomechanical Tracking</div>
                </div>
                <div>
                  <div className="text-2xl font-bold font-heading text-forest">Real AI</div>
                  <div className="text-xs text-slate-secondary mt-0.5">Gemini Coaching Logic</div>
                </div>
                <div>
                  <div className="text-2xl font-bold font-heading text-forest">0-100</div>
                  <div className="text-xs text-slate-secondary mt-0.5">Movement Safety Score</div>
                </div>
              </div>
            </motion.div>

            {/* Right Column: High-Tech Biomechanics Visualizer */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="lg:col-span-5 relative"
            >
              <div className="relative mx-auto max-w-md bg-white rounded-3xl p-4 shadow-elevated border border-slate-border overflow-hidden">
                {/* Visualizer header */}
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-brand animate-pulse" />
                    <span className="text-xs font-semibold text-forest uppercase tracking-wider">
                      Live Delivery Tracking
                    </span>
                  </div>
                  <span className="text-xs font-medium px-2 py-0.5 rounded bg-mint-100 text-forest">
                    Side-View HD
                  </span>
                </div>

                {/* Bowler Visual Area */}
                <div className="relative aspect-[4/5] bg-gradient-to-b from-slate-50 to-mint-50 rounded-2xl overflow-hidden flex items-center justify-center border border-slate-100">
                  {/* SVG Fast Bowler Simulation with AI Skeletal Nodes */}
                  <svg viewBox="0 0 400 500" className="w-full h-full p-6" fill="none" xmlns="http://www.w3.org/2000/svg">
                    {/* Turf ground */}
                    <line x1="20" y1="460" x2="380" y2="460" stroke="#047857" strokeWidth="4" strokeLinecap="round" />
                    <line x1="160" y1="460" x2="160" y2="420" stroke="#CBD5E1" strokeWidth="3" /> {/* Crease */}

                    {/* Bowler Dynamic Pose: Delivery Stride (Front Foot Plant & Arm Cocked) */}
                    {/* Skeleton Bones */}
                    <line x1="220" y1="120" x2="220" y2="240" stroke="#047857" strokeWidth="4" strokeLinecap="round" /> {/* Spine */}
                    <line x1="180" y1="150" x2="260" y2="150" stroke="#047857" strokeWidth="4" /> {/* Shoulders */}
                    <line x1="190" y1="240" x2="250" y2="240" stroke="#047857" strokeWidth="4" /> {/* Pelvis */}
                    
                    {/* Bowling Arm (Apex) */}
                    <line x1="260" y1="150" x2="300" y2="90" stroke="#047857" strokeWidth="4" strokeLinecap="round" />
                    <line x1="300" y1="90" x2="340" y2="50" stroke="#047857" strokeWidth="4" strokeLinecap="round" />

                    {/* Non-bowling arm (Guiding) */}
                    <line x1="180" y1="150" x2="140" y2="180" stroke="#047857" strokeWidth="3.5" />
                    <line x1="140" y1="180" x2="110" y2="160" stroke="#047857" strokeWidth="3.5" />

                    {/* Front Leg (Bracing onto Crease) */}
                    <line x1="190" y1="240" x2="160" y2="350" stroke="#047857" strokeWidth="4" strokeLinecap="round" />
                    <line x1="160" y1="350" x2="150" y2="455" stroke="#047857" strokeWidth="4" strokeLinecap="round" />

                    {/* Back Leg (Trailing) */}
                    <line x1="250" y1="240" x2="290" y2="340" stroke="#047857" strokeWidth="4" strokeLinecap="round" />
                    <line x1="290" y1="340" x2="320" y2="430" stroke="#047857" strokeWidth="4" strokeLinecap="round" />

                    {/* Joint Nodes */}
                    <circle cx="220" cy="80" r="18" fill="#E8F5EE" stroke="#064E3B" strokeWidth="3" /> {/* Head */}
                    <circle cx="260" cy="150" r="6" fill="#047857" />
                    <circle cx="300" cy="90" r="6" fill="#047857" />
                    <circle cx="340" cy="50" r="7" fill="#064E3B" /> {/* Bowling Hand */}
                    {/* Cricket Ball */}
                    <circle cx="348" cy="42" r="9" fill="#DC2626" />
                    <circle cx="348" cy="42" r="3" fill="#FFFFFF" />

                    <circle cx="180" cy="150" r="5" fill="#047857" />
                    <circle cx="190" cy="240" r="6" fill="#047857" />
                    <circle cx="250" cy="240" r="6" fill="#047857" />
                    
                    <circle cx="160" cy="350" r="7" fill="#047857" /> {/* Front Knee */}
                    <circle cx="150" cy="455" r="6" fill="#064E3B" /> {/* Front Foot Plant */}

                    {/* Dynamic Biomechanical Angle Annotations */}
                    <g transform="translate(160, 320)">
                      <rect x="0" y="0" width="84" height="26" rx="6" fill="#FFFFFF" stroke="#047857" strokeWidth="1.5" />
                      <text x="7" y="17" fill="#064E3B" fontSize="11" fontWeight="bold">Knee: 168°</text>
                    </g>

                    <g transform="translate(235, 175)">
                      <rect x="0" y="0" width="86" height="26" rx="6" fill="#FFFFFF" stroke="#047857" strokeWidth="1.5" />
                      <text x="7" y="17" fill="#064E3B" fontSize="11" fontWeight="bold">Trunk: 18.5°</text>
                    </g>
                  </svg>

                  {/* Overlay Badges */}
                  <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm text-xs">
                    <span className="text-slate-secondary">Phase: </span>
                    <span className="font-bold text-forest">Front Foot Contact</span>
                  </div>

                  <div className="absolute bottom-4 right-4 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm text-xs flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4 text-emerald-brand" />
                    <span className="font-semibold text-forest">Stable Landing Brace</span>
                  </div>
                </div>

                {/* Visualizer Footer summary */}
                <div className="mt-3 pt-3 flex items-center justify-between text-xs text-slate-secondary">
                  <span>Tracking 33 Landmarks</span>
                  <span className="text-emerald-brand font-semibold">94.8% Pose Confidence</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. WHAT IS PACEGUARD */}
      <section className="py-16 lg:py-24 bg-white border-t border-slate-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-5">
              <span className="text-xs uppercase font-bold tracking-wider text-emerald-brand">
                Purpose & Vision
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-forest">
                Built to protect fast bowlers and elevate performance.
              </h2>
              <p className="text-base text-slate-secondary leading-relaxed">
                Fast bowling is one of the most physically demanding actions in sport. At delivery, bowlers absorb impact forces up to 8 to 9 times their body weight in less than a tenth of a second.
              </p>
              <p className="text-base text-slate-secondary leading-relaxed">
                PaceGuard bridges the gap between elite sports biomechanics laboratories and everyday cricket grounds. By turning ordinary smartphone video into objective joint measurements and actionable AI coaching, every bowler can spot risky habits before they lead to injury.
              </p>
              <div className="pt-2">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-brand hover:text-emerald-hover"
                >
                  <span>Learn more about our methodology</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-6 rounded-2xl bg-mint-50 border border-mint-200">
                <ShieldCheck className="w-8 h-8 text-emerald-brand mb-3" />
                <h3 className="font-bold text-forest text-base mb-1">Injury Screening</h3>
                <p className="text-xs text-slate-secondary leading-relaxed">
                  Screen knee collapsing, sideways spine tilt, and elbow hyperextension during delivery.
                </p>
              </div>
              <div className="p-6 rounded-2xl bg-white border border-slate-border shadow-soft">
                <Activity className="w-8 h-8 text-emerald-brand mb-3" />
                <h3 className="font-bold text-forest text-base mb-1">Kinematic Analysis</h3>
                <p className="text-xs text-slate-secondary leading-relaxed">
                  Measure critical joint angles across all 5 phases with frame-accurate computer vision.
                </p>
              </div>
              <div className="p-6 rounded-2xl bg-white border border-slate-border shadow-soft">
                <Sparkles className="w-8 h-8 text-emerald-brand mb-3" />
                <h3 className="font-bold text-forest text-base mb-1">AI Coaching Drills</h3>
                <p className="text-xs text-slate-secondary leading-relaxed">
                  Personalized corrective recommendations powered by the Google Gemini API.
                </p>
              </div>
              <div className="p-6 rounded-2xl bg-mint-50 border border-mint-200">
                <FileCheck2 className="w-8 h-8 text-emerald-brand mb-3" />
                <h3 className="font-bold text-forest text-base mb-1">Coaches PDF Reports</h3>
                <p className="text-xs text-slate-secondary leading-relaxed">
                  Download structured, shareable reports designed for coaches, clubs, and academies.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. SMARTER BOWLING STARTS HERE */}
      <section className="py-16 lg:py-24 bg-mint-50/60 border-t border-slate-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-xs uppercase font-bold tracking-wider text-emerald-brand">
            Core Capabilities
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-forest mt-2 mb-4">
            Smarter Bowling Starts Here
          </h2>
          <p className="text-slate-secondary max-w-2xl mx-auto text-base mb-12">
            PaceGuard focuses purely on fast bowling mechanics and injury risk screening without unnecessary distractions.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
            <div className="bg-white p-8 rounded-2xl border border-slate-border shadow-soft hover:shadow-card transition-all">
              <div className="w-12 h-12 rounded-xl bg-mint-100 text-emerald-brand flex items-center justify-center mb-5">
                <Activity className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-forest mb-2">1. Analyse Your Bowling</h3>
              <p className="text-sm text-slate-secondary leading-relaxed mb-4">
                Upload a video of any delivery. Our computer vision tracks shoulders, elbows, hips, knees, and ankles across the entire bowling stride.
              </p>
              <ul className="text-xs text-slate-secondary space-y-2">
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-brand" />
                  Side-on & front camera angles
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-brand" />
                  Full skeleton motion tracking
                </li>
              </ul>
            </div>

            <div className="bg-white p-8 rounded-2xl border border-slate-border shadow-soft hover:shadow-card transition-all">
              <div className="w-12 h-12 rounded-xl bg-mint-100 text-emerald-brand flex items-center justify-center mb-5">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-forest mb-2">2. Identify Risky Movements</h3>
              <p className="text-sm text-slate-secondary leading-relaxed mb-4">
                Receive an objective 0 to 100 screening score. High-risk actions like severe lumbar lean or collapsing knee joints are flagged immediately.
              </p>
              <ul className="text-xs text-slate-secondary space-y-2">
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-brand" />
                  Transparent sports biomechanics rules
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-brand" />
                  Evidence key frames & angle markers
                </li>
              </ul>
            </div>

            <div className="bg-white p-8 rounded-2xl border border-slate-border shadow-soft hover:shadow-card transition-all">
              <div className="w-12 h-12 rounded-xl bg-mint-100 text-emerald-brand flex items-center justify-center mb-5">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-forest mb-2">3. Get Personalised AI Advice</h3>
              <p className="text-sm text-slate-secondary leading-relaxed mb-4">
                Gemini AI reviews your observed kinematics and generates clear, practical coaching priorities and drills to correct technique.
              </p>
              <ul className="text-xs text-slate-secondary space-y-2">
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-brand" />
                  Actionable training drill suggestions
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-brand" />
                  Contextual question-and-answer assistant
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 4. HOW PACEGUARD WORKS */}
      <section id="how-it-works" className="py-16 lg:py-24 bg-white border-t border-slate-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs uppercase font-bold tracking-wider text-emerald-brand">
              Step-by-Step
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-forest mt-2 mb-4">
              How PaceGuard Works
            </h2>
            <p className="text-slate-secondary text-base">
              A frictionless five-step analysis pipeline with no signup or payment required.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            {steps.map((step, idx) => (
              <div
                key={step.num}
                className="relative bg-slate-50/80 p-6 rounded-2xl border border-slate-200 flex flex-col justify-between"
              >
                <div>
                  <div className="text-xs font-bold font-heading text-emerald-brand mb-2">
                    STEP {step.num}
                  </div>
                  <h3 className="text-base font-bold text-forest mb-2">
                    {step.title}
                  </h3>
                  <p className="text-xs text-slate-secondary leading-relaxed">
                    {step.desc}
                  </p>
                </div>
                {idx < 4 && (
                  <div className="hidden md:block absolute -right-3 top-1/2 -translate-y-1/2 z-10">
                    <ChevronRight className="w-5 h-5 text-slate-300" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. UNDERSTAND YOUR BOWLING ACTION */}
      <section className="py-16 lg:py-24 bg-mint-50/50 border-t border-slate-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs uppercase font-bold tracking-wider text-emerald-brand">
              Biomechanical Breakdown
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-forest mt-2 mb-4">
              The 5 Stages of Cricket Fast Bowling
            </h2>
            <p className="text-slate-secondary text-base">
              PaceGuard partitions your delivery into the five standard sports science phases.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {phases.map((phase) => (
              <div
                key={phase.name}
                className="bg-white p-5 rounded-2xl border border-slate-border shadow-soft flex flex-col justify-between"
              >
                <div>
                  <div className="h-1.5 w-8 rounded-full bg-emerald-brand mb-3" />
                  <h3 className="font-bold text-forest text-sm mb-2">
                    {phase.name}
                  </h3>
                  <p className="text-xs text-slate-secondary leading-relaxed">
                    {phase.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. CALL TO ACTION SECTION */}
      <section className="py-16 lg:py-20 bg-gradient-to-r from-forest to-emerald-dark text-white border-t border-slate-border">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
            Take the Next Step Towards Better Bowling.
          </h2>
          <p className="text-mint-100 max-w-2xl mx-auto text-base sm:text-lg leading-relaxed">
            Upload your bowling video and understand how your body moves during every delivery. Protect your joints, refine your mechanics, and bowl with confidence.
          </p>
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/video-analysis"
              className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl font-bold text-base bg-white hover:bg-mint-50 text-forest shadow-elevated transition-all duration-200 hover:-translate-y-0.5"
            >
              <span>Start Your Analysis</span>
              <ArrowRight className="w-5 h-5 text-emerald-brand" />
            </Link>
            <Link
              to="/about"
              className="inline-flex items-center justify-center px-6 py-4 rounded-xl font-medium text-base text-white border border-white/30 hover:bg-white/10 transition-all"
            >
              <span>Read About Methodology</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
