import React from 'react';
import { useLocation } from 'react-router-dom';

export const PageBackground: React.FC = () => {
  const location = useLocation();
  const path = location.pathname;

  let variant: 'home' | 'analysis' | 'risk' | 'recommendations' | 'reports' | 'about' | 'faqs' = 'home';
  if (path.includes('video-analysis')) variant = 'analysis';
  else if (path.includes('risk-detection')) variant = 'risk';
  else if (path.includes('ai-recommendations')) variant = 'recommendations';
  else if (path.includes('reports')) variant = 'reports';
  else if (path.includes('about')) variant = 'about';
  else if (path.includes('faqs')) variant = 'faqs';

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden select-none"
      style={{ zIndex: 0 }}
      aria-hidden="true"
    >
      {/* 1. Global Light Base Layer: Cricket Training Ground + Soft Frosted Mint/White Veil */}
      <div
        className="absolute -inset-8 bg-cover bg-no-repeat bg-center"
        style={{
          backgroundImage: `
            linear-gradient(180deg, rgba(255, 255, 255, 0.72) 0%, rgba(248, 250, 252, 0.82) 48%, rgba(241, 245, 249, 0.90) 100%),
            url('/hero_cricket.jpg')
          `,
          animation: 'pg-cricket-drift 26s ease-in-out infinite alternate',
          transformOrigin: 'center center',
        }}
      />

      {/* 2. Page-Specific Decorative SVG Motion Graphics Layers */}

      {/* HOME: Cricket Ball Trajectory Motion Trails & Floating Focus Elements */}
      {variant === 'home' && (
        <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="homeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#047857" stopOpacity="0.18" />
              <stop offset="60%" stopColor="#10B981" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="ballTrail" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#047857" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#D97706" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Sweeping Bowling Trajectory Arch */}
          <path
            d="M -100,500 C 350,150 750,100 1300,380"
            fill="none"
            stroke="url(#homeGrad)"
            strokeWidth="2.5"
            strokeDasharray="8 6"
            className="animate-pulse"
            style={{ animationDuration: '6s' }}
          />

          {/* Ball Release Flight Trail */}
          <path
            d="M 200,650 Q 600,120 1400,240"
            fill="none"
            stroke="url(#ballTrail)"
            strokeWidth="3"
            strokeDasharray="14 10"
            className="opacity-60"
          />

          {/* Floating Subtle Geometric Ring Elements */}
          <g className="animate-float" style={{ animationDuration: '9s' }}>
            <circle cx="82%" cy="22%" r="130" fill="none" stroke="#047857" strokeWidth="1.2" strokeOpacity="0.10" strokeDasharray="6 4" />
            <circle cx="82%" cy="22%" r="75" fill="none" stroke="#064E3B" strokeWidth="1" strokeOpacity="0.08" />
            <circle cx="82%" cy="22%" r="5" fill="#047857" fillOpacity="0.25" />
          </g>

          <g className="animate-float" style={{ animationDuration: '12s', animationDelay: '1.5s' }}>
            <circle cx="12%" cy="68%" r="90" fill="none" stroke="#047857" strokeWidth="1" strokeOpacity="0.10" strokeDasharray="4 4" />
            <circle cx="12%" cy="68%" r="40" fill="none" stroke="#D97706" strokeWidth="1" strokeOpacity="0.08" />
          </g>
        </svg>
      )}

      {/* VIDEO ANALYSIS: Computer Vision Grid, Scanline & Tracking Nodes */}
      {variant === 'analysis' && (
        <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="cvGrid" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#047857" strokeWidth="0.5" strokeOpacity="0.04" />
              <circle cx="60" cy="60" r="1" fill="#047857" fillOpacity="0.12" />
            </pattern>
            <linearGradient id="scanBeam" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#047857" stopOpacity="0" />
              <stop offset="50%" stopColor="#047857" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#047857" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Subdued CV Spatial Coordinate Grid */}
          <rect width="100%" height="100%" fill="url(#cvGrid)" />

          {/* Ambient Scanline Beam (non-distracting, pointer-events none) */}
          <rect width="100%" height="90" y="28%" fill="url(#scanBeam)" className="animate-float" style={{ animationDuration: '8s' }} />

          {/* Calibrated Target Corner Reticles */}
          <g stroke="#047857" strokeWidth="1.5" strokeOpacity="0.18">
            <path d="M 50,40 L 50,20 L 70,20" fill="none" />
            <path d="M 94%,40 L 94%,20 L 92%,20" fill="none" />
            <path d="M 50,92% L 50,94% L 70,94%" fill="none" />
            <path d="M 94%,92% L 94%,94% L 92%,94%" fill="none" />
          </g>
        </svg>
      )}

      {/* RISK DETECTION: Biomechanical Angular Connectors & Kinetic Chain Lines */}
      {variant === 'risk' && (
        <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="kineticGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#064E3B" stopOpacity="0.15" />
              <stop offset="50%" stopColor="#047857" stopOpacity="0.10" />
              <stop offset="100%" stopColor="#D97706" stopOpacity="0.12" />
            </linearGradient>
          </defs>

          <g stroke="url(#kineticGrad)" strokeWidth="1.8" fill="none" className="opacity-70">
            <line x1="15%" y1="20%" x2="28%" y2="45%" strokeDasharray="6 4" />
            <line x1="28%" y1="45%" x2="22%" y2="78%" strokeDasharray="8 6" />
            <line x1="22%" y1="78%" x2="35%" y2="88%" />

            <line x1="85%" y1="25%" x2="72%" y2="52%" strokeDasharray="6 4" />
            <line x1="72%" y1="52%" x2="78%" y2="80%" strokeDasharray="8 6" />
          </g>

          <g fill="#047857" fillOpacity="0.15">
            <circle cx="15%" cy="20%" r="5" />
            <circle cx="28%" cy="45%" r="6" />
            <circle cx="22%" cy="78%" r="6" />
            <circle cx="85%" cy="25%" r="5" />
            <circle cx="72%" cy="52%" r="6" />
            <circle cx="78%" cy="80%" r="6" />
          </g>
        </svg>
      )}

      {/* AI RECOMMENDATIONS: Neural Network Constellation & Soft Mint Glows */}
      {variant === 'recommendations' && (
        <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="aiMintGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.10" />
              <stop offset="70%" stopColor="#34D399" stopOpacity="0.03" />
              <stop offset="100%" stopColor="#F8FAFC" stopOpacity="0" />
            </radialGradient>
          </defs>

          <circle cx="20%" cy="30%" r="220" fill="url(#aiMintGlow)" />
          <circle cx="80%" cy="65%" r="260" fill="url(#aiMintGlow)" />

          <g stroke="#047857" strokeOpacity="0.12" strokeWidth="1" fill="none">
            <line x1="18%" y1="26%" x2="26%" y2="38%" />
            <line x1="26%" y1="38%" x2="16%" y2="44%" />
            <line x1="26%" y1="38%" x2="34%" y2="30%" />
            <line x1="74%" y1="60%" x2="82%" y2="72%" />
            <line x1="82%" y1="72%" x2="88%" y2="62%" />
            <line x1="82%" y1="72%" x2="78%" y2="82%" />
          </g>

          <g fill="#047857" fillOpacity="0.22">
            <circle cx="18%" cy="26%" r="3.5" />
            <circle cx="26%" cy="38%" r="4" />
            <circle cx="16%" cy="44%" r="3" />
            <circle cx="34%" cy="30%" r="3" />
            <circle cx="74%" cy="60%" r="3.5" />
            <circle cx="82%" cy="72%" r="4" />
            <circle cx="88%" cy="62%" r="3" />
            <circle cx="78%" cy="82%" r="3" />
          </g>
        </svg>
      )}

      {/* REPORTS: Clean Architectural Framing & Precision Alignment Grid */}
      {variant === 'reports' && (
        <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <g stroke="#64748B" strokeWidth="0.8" strokeOpacity="0.10">
            <line x1="6%" y1="0" x2="6%" y2="100%" strokeDasharray="8 8" />
            <line x1="94%" y1="0" x2="94%" y2="100%" strokeDasharray="8 8" />
            <line x1="0" y1="90" x2="100%" y2="90" strokeDasharray="8 8" />
          </g>
          <g fill="#64748B" fillOpacity="0.20">
            <rect x="6%" y="90" width="3" height="3" />
            <rect x="94%" y="90" width="3" height="3" />
          </g>
        </svg>
      )}

      {/* ABOUT PACEGUARD: Cricket Pitch Crease Geometry & Athletic Lines */}
      {variant === 'about' && (
        <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <g stroke="#047857" strokeOpacity="0.09" strokeWidth="1.5" fill="none">
            <line x1="8%" y1="42%" x2="92%" y2="42%" />
            <line x1="25%" y1="42%" x2="25%" y2="58%" />
            <line x1="75%" y1="42%" x2="75%" y2="58%" />
            <circle cx="50%" cy="50%" r="340" strokeDasharray="10 8" />
            <circle cx="50%" cy="50%" r="180" strokeDasharray="6 6" />
          </g>
        </svg>
      )}

      {/* FAQS: Calm Minimalist Radial Flow */}
      {variant === 'faqs' && (
        <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="faqSoftGrad" cx="50%" cy="30%" r="60%">
              <stop offset="0%" stopColor="#D1FAE5" stopOpacity="0.20" />
              <stop offset="60%" stopColor="#E8F5EE" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#F8FAFC" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="50%" cy="35%" r="480" fill="url(#faqSoftGrad)" />
          <g stroke="#047857" strokeOpacity="0.07" strokeWidth="1" fill="none">
            <circle cx="50%" cy="35%" r="280" strokeDasharray="5 5" />
            <circle cx="50%" cy="35%" r="420" strokeDasharray="8 6" />
          </g>
        </svg>
      )}
    </div>
  );
};
