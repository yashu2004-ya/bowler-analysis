import React, { createContext, useContext, useState, useEffect } from 'react';
import type { FullAnalysisResult } from '../types';
import { fetchAnalysisResult } from '../services/api';

interface AnalysisContextType {
  currentAnalysis: FullAnalysisResult | null;
  setCurrentAnalysis: (data: FullAnalysisResult | null) => void;
  loadAnalysis: (id: string) => Promise<void>;
  loading: boolean;
  clearAnalysis: () => void;
}

const AnalysisContext = createContext<AnalysisContextType | undefined>(undefined);

export const AnalysisProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentAnalysis, setCurrentAnalysis] = useState<FullAnalysisResult | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    // Only load saved analysis if it exists and had its events confirmed
    const savedId = localStorage.getItem('paceguard_analysis_id');
    if (savedId && !currentAnalysis) {
      fetchAnalysisResult(savedId)
        .then((data) => {
          if (data && data.events_confirmed) {
            setCurrentAnalysis(data);
          } else {
            // Unconfirmed or stale session - clear it out so premature results don't show
            localStorage.removeItem('paceguard_analysis_id');
          }
        })
        .catch(() => {
          localStorage.removeItem('paceguard_analysis_id');
        });
    }
  }, []);

  const loadAnalysis = async (id: string) => {
    setLoading(true);
    try {
      const data = await fetchAnalysisResult(id);
      setCurrentAnalysis(data);
      localStorage.setItem('paceguard_analysis_id', id);
    } catch (err) {
      console.warn("Could not load stored analysis session:", err);
      localStorage.removeItem('paceguard_analysis_id');
    } finally {
      setLoading(false);
    }
  };

  const clearAnalysis = () => {
    setCurrentAnalysis(null);
    localStorage.removeItem('paceguard_analysis_id');
  };

  return (
    <AnalysisContext.Provider value={{ currentAnalysis, setCurrentAnalysis, loadAnalysis, loading, clearAnalysis }}>
      {children}
    </AnalysisContext.Provider>
  );
};

export const useAnalysis = () => {
  const context = useContext(AnalysisContext);
  if (!context) throw new Error('useAnalysis must be used within an AnalysisProvider');
  return context;
};
