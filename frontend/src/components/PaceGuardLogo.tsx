import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const PaceGuardLogo: React.FC<LogoProps> = ({ size = 'md', className = '' }) => {
  const dims = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
  }[size];

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div className={`relative ${dims} flex-shrink-0 flex items-center justify-center`}>
        <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-sm">
          {/* Outer Protective Shield */}
          <path
            d="M50 8L86 22V52C86 73 70 90 50 96C30 90 14 73 14 52V22L50 8Z"
            fill="#E8F5EE"
            stroke="#047857"
            strokeWidth="5"
            strokeLinejoin="round"
          />
          {/* Inner Motion Arc */}
          <path
            d="M28 50C28 37.8497 37.8497 28 50 28C62.1503 28 72 37.8497 72 50C72 62.1503 62.1503 72 50 72"
            stroke="#064E3B"
            strokeWidth="4"
            strokeDasharray="6 4"
            strokeLinecap="round"
          />
          {/* Cricket Seam / Velocity Arrow */}
          <path
            d="M50 22C43 32 43 68 50 78"
            stroke="#047857"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M44 34L49 39M44 48L49 53M44 62L49 67"
            stroke="#047857"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Biomechanical Joint Anchor Points */}
          <circle cx="50" cy="50" r="7" fill="#047857" />
          <circle cx="50" cy="50" r="3" fill="#FFFFFF" />
          <circle cx="70" cy="35" r="4" fill="#065F46" />
        </svg>
      </div>
      <div className="flex flex-col">
        <span className="font-heading font-extrabold text-xl tracking-tight text-[#064E3B] leading-none">
          Pace<span className="text-[#047857]">Guard</span>
        </span>
        <span className="text-[10px] uppercase font-semibold tracking-wider text-[#64748B] mt-0.5">
          Cricket Biomechanics
        </span>
      </div>
    </div>
  );
};
