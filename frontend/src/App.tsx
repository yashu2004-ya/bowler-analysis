import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { AnalysisProvider } from './context/AnalysisContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { PageBackground } from './components/PageBackground';
import { PageTransition } from './components/PageTransition';

// Pages
import { Home } from './pages/Home/Home';
import { RecordingGuidelines } from './pages/RecordingGuidelines/RecordingGuidelines';
import { VideoAnalysis } from './pages/VideoAnalysis/VideoAnalysis';
import { RiskDetection } from './pages/RiskDetection/RiskDetection';
import { AIRecommendations } from './pages/AIRecommendations/AIRecommendations';
import { Dashboard } from './pages/Dashboard/Dashboard';
import { Reports } from './pages/Reports/Reports';
import { About } from './pages/About/About';
import { FAQs } from './pages/FAQ/FAQs';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);
  return null;
};

const AnimatedRoutes: React.FC = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageTransition><Home /></PageTransition>} />
        <Route path="/recording-guidelines" element={<PageTransition><RecordingGuidelines /></PageTransition>} />
        <Route path="/video-analysis" element={<PageTransition><VideoAnalysis /></PageTransition>} />
        <Route path="/risk-detection" element={<PageTransition><RiskDetection /></PageTransition>} />
        <Route path="/ai-recommendations" element={<PageTransition><AIRecommendations /></PageTransition>} />
        <Route path="/dashboard" element={<PageTransition><Dashboard /></PageTransition>} />
        <Route path="/reports" element={<PageTransition><Reports /></PageTransition>} />
        <Route path="/about" element={<PageTransition><About /></PageTransition>} />
        <Route path="/faqs" element={<PageTransition><FAQs /></PageTransition>} />
      </Routes>
    </AnimatePresence>
  );
};

export const App: React.FC = () => {
  return (
    <MotionConfig reducedMotion="user">
      <AnalysisProvider>
        <BrowserRouter>
          <ScrollToTop />
          <div className="flex flex-col min-h-screen relative">
            {/* Ambient Motion Background Layer */}
            <PageBackground />

            {/* Sticky Navigation Bar */}
            <Navbar />

            {/* Smooth Animated Page Routing */}
            <div className="flex-1 relative" style={{ zIndex: 1 }}>
              <AnimatedRoutes />
            </div>

            {/* Footer */}
            <Footer />
          </div>
        </BrowserRouter>
      </AnalysisProvider>
    </MotionConfig>
  );
};

export default App;
