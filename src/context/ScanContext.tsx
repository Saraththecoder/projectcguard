import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type RiskLevel = 'HIGH' | 'MEDIUM' | 'LOW' | 'SAFE';

export interface ScanResult {
  id: string;
  text: string;
  type: 'message' | 'url';
  verdict: RiskLevel;
  confidence: number;
  title: string;
  explanation: string;
  signals: string[];
  scamType: string;
  date: string;
  actionTaken?: 'REPORTED' | 'BLOCKED' | 'IGNORED';
}

interface ScanContextType {
  scans: ScanResult[];
  addScan: (scan: Omit<ScanResult, 'id' | 'date'>) => ScanResult;
  updateScanAction: (id: string, action: 'REPORTED' | 'BLOCKED' | 'IGNORED') => void;
  clearHistory: () => void;
}

const ScanContext = createContext<ScanContextType | undefined>(undefined);

export function ScanProvider({ children }: { children: ReactNode }) {
  const [scans, setScans] = useState<ScanResult[]>(() => {
    const saved = localStorage.getItem('cguard_scans');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem('cguard_scans', JSON.stringify(scans));
  }, [scans]);

  const addScan = (scanData: Omit<ScanResult, 'id' | 'date'>) => {
    const newScan: ScanResult = {
      ...scanData,
      id: Math.random().toString(36).substring(2, 9),
      date: new Date().toISOString(),
    };
    setScans((prev) => [newScan, ...prev]);
    return newScan;
  };

  const updateScanAction = (id: string, action: 'REPORTED' | 'BLOCKED' | 'IGNORED') => {
    setScans((prev) =>
      prev.map((scan) => (scan.id === id ? { ...scan, actionTaken: action } : scan))
    );
  };

  const clearHistory = () => {
    setScans([]);
  };

  return (
    <ScanContext.Provider value={{ scans, addScan, updateScanAction, clearHistory }}>
      {children}
    </ScanContext.Provider>
  );
}

export function useScanContext() {
  const context = useContext(ScanContext);
  if (context === undefined) {
    throw new Error('useScanContext must be used within a ScanProvider');
  }
  return context;
}
