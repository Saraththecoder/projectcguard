import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { AlertTriangle, Loader2, CheckCircle2 } from 'lucide-react';
import { useScanContext, ScanResult } from '../context/ScanContext';
import { analyzeContent } from '../lib/gemini';

export default function ScanMessage() {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentResult, setCurrentResult] = useState<ScanResult | null>(null);
  
  const { scans, addScan, updateScanAction } = useScanContext();
  const location = useLocation();

  useEffect(() => {
    // If navigated from History or Dashboard with a scanId, load it
    const state = location.state as { scanId?: string } | null;
    if (state?.scanId) {
      const existingScan = scans.find(s => s.id === state.scanId);
      if (existingScan) {
        setInput(existingScan.text);
        setCurrentResult(existingScan);
      }
    }
  }, [location.state, scans]);

  const handleScan = async () => {
    if (!input.trim()) return;
    
    setLoading(true);
    setError(null);
    setCurrentResult(null);

    try {
      const result = await analyzeContent(input);
      const newScan = addScan({
        text: input,
        type: 'message',
        ...result
      });
      setCurrentResult(newScan);
    } catch (err: any) {
      setError(err.message || 'An error occurred during analysis.');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = (action: 'REPORTED' | 'BLOCKED' | 'IGNORED') => {
    if (currentResult) {
      updateScanAction(currentResult.id, action);
      setCurrentResult({ ...currentResult, actionTaken: action });
    }
  };

  const getRiskTextColor = (verdict: string) => {
    switch (verdict) {
      case 'HIGH': return 'text-red-600';
      case 'MEDIUM': return 'text-orange-600';
      case 'LOW': return 'text-green-600';
      case 'SAFE': return 'text-emerald-600';
      default: return 'text-gray-600';
    }
  };

  const getRiskBorderColor = (verdict: string) => {
    switch (verdict) {
      case 'HIGH': return 'bg-red-600';
      case 'MEDIUM': return 'bg-orange-500';
      case 'LOW': return 'bg-green-500';
      case 'SAFE': return 'bg-emerald-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-gray-900 font-serif">Scan Message</h1>
        <p className="text-gray-500">Analyze SMS, emails, or chat messages for scam patterns</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <h2 className="text-xl font-bold text-gray-900 mb-6 font-serif">Paste Message</h2>
        <div className="space-y-4">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste suspicious message, email, or URL"
            className="w-full h-32 p-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all resize-none text-gray-800 placeholder:text-gray-400"
          />
          {error && (
            <div className="p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-100">
              {error}
            </div>
          )}
          <button 
            onClick={handleScan}
            disabled={loading || !input.trim()}
            className="py-3 px-8 bg-[#000080] hover:bg-blue-900 disabled:bg-blue-300 text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Analyze Message'}
          </button>
        </div>
      </div>

      {currentResult && (
        <>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex animate-in fade-in slide-in-from-bottom-4">
            <div className={`w-1.5 ${getRiskBorderColor(currentResult.verdict)}`}></div>
            <div className="p-8 flex-1">
              <div className="flex items-center gap-3 mb-4">
                <AlertTriangle className={`w-8 h-8 ${getRiskTextColor(currentResult.verdict)}`} />
                <h2 className="text-xl font-bold text-gray-900 font-serif">Scan Result</h2>
              </div>
              <div className="space-y-4">
                <p className="text-sm font-bold">
                  Risk Level: <span className={getRiskTextColor(currentResult.verdict)}>{currentResult.verdict} RISK</span>
                </p>
                <p className="text-sm text-gray-700 font-medium">{currentResult.title}</p>
                {currentResult.signals.length > 0 && (
                  <ul className={`space-y-2 text-sm font-medium text-gray-900 list-disc list-inside marker:${getRiskTextColor(currentResult.verdict)}`}>
                    {currentResult.signals.map((signal, idx) => (
                      <li key={idx}>{signal}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 delay-150">
            <h2 className="text-xl font-bold text-gray-900 font-serif">AI Explanation</h2>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 space-y-8">
              <p className="text-gray-700 font-medium leading-relaxed tracking-wide">
                {currentResult.explanation}
              </p>
              
              <div className="h-px bg-gray-200 w-full" />
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <span className="font-serif font-bold text-gray-900">Suggested Actions</span>
                
                {currentResult.actionTaken ? (
                  <div className="flex items-center gap-2 text-emerald-600 font-medium bg-emerald-50 px-4 py-2 rounded-lg border border-emerald-100">
                    <CheckCircle2 className="w-5 h-5" />
                    Action Taken: {currentResult.actionTaken}
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-4">
                    <button 
                      onClick={() => handleAction('REPORTED')}
                      className="px-6 py-2 bg-[#D65A5A] hover:bg-red-600 text-white rounded-lg font-medium transition-colors"
                    >
                      Report Scam
                    </button>
                    <button 
                      onClick={() => handleAction('BLOCKED')}
                      className="px-6 py-2 bg-[#D49A5A] hover:bg-orange-500 text-white rounded-lg font-medium transition-colors"
                    >
                      Block Sender
                    </button>
                    <button 
                      onClick={() => handleAction('IGNORED')}
                      className="px-6 py-2 bg-gray-300 hover:bg-gray-400 text-gray-800 rounded-lg font-medium transition-colors flex items-center gap-2"
                    >
                      <div className="w-2 h-2 rounded-full bg-gray-500" />
                      Ignore
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
