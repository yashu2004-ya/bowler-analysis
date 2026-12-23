import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { PaceGuardLogo } from './PaceGuardLogo';
import { Menu, X, ArrowRight } from 'lucide-react';

interface NavbarProps {
  hasActiveSession?: boolean;
}

export const Navbar: React.FC<NavbarProps> = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Recording Guidelines', path: '/recording-guidelines' },
    { name: 'Video Analysis', path: '/video-analysis' },
    { name: 'Risk Detection', path: '/risk-detection' },
    { name: 'AI Recommendations', path: '/ai-recommendations' },
    { name: 'Dashboard', path: '/dashboard' },
    { name: 'Reports', path: '/reports' },
    { name: 'About PaceGuard', path: '/about' },
    { name: 'FAQs', path: '/faqs' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-xl border-b border-slate-200/80 shadow-[0_2px_16px_-4px_rgba(6,78,59,0.06)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center focus:outline-none group">
            <PaceGuardLogo size="md" />
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  `px-2.5 py-2 text-[12.5px] xl:text-[13px] font-medium rounded-xl transition-colors duration-200 relative whitespace-nowrap ${
                    isActive
                      ? 'text-forest font-semibold'
                      : 'text-slate-secondary hover:text-forest hover:bg-slate-50/90'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-pill"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-xl bg-mint-100/85 border border-emerald-200/70 -z-10"
                      />
                    )}
                    <span>{link.name}</span>
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-bar"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        className="absolute bottom-0.5 left-3 right-3 h-0.5 bg-emerald-brand rounded-full"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Right Action Button */}
          <div className="hidden lg:flex items-center space-x-3">
            <Link
              to="/video-analysis"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm bg-gradient-to-r from-emerald-brand to-forest hover:from-emerald-hover hover:to-forest-deep text-white shadow-soft transition-all duration-200 hover:shadow-card hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap"
            >
              <span>Start Analysis</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Mobile menu trigger */}
          <div className="flex items-center lg:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-secondary hover:text-forest hover:bg-slate-100 transition-colors focus:outline-none"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden overflow-hidden border-b border-slate-border bg-white/95 backdrop-blur-md px-4 pt-2 pb-6 space-y-1 shadow-elevated"
          >
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-4 py-2.5 rounded-xl text-base font-medium transition-colors ${
                    isActive
                      ? 'text-forest font-semibold bg-mint-100 border border-emerald-200/70'
                      : 'text-slate-secondary hover:text-forest hover:bg-slate-50'
                  }`
                }
              >
                {link.name}
              </NavLink>
            ))}
            <div className="pt-3">
              <Link
                to="/video-analysis"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm bg-gradient-to-r from-emerald-brand to-forest hover:from-emerald-hover hover:to-forest-deep text-white shadow-soft"
              >
                <span>Start Analysis</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
