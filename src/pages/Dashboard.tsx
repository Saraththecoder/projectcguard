import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ShieldAlert, ShieldCheck, AlertTriangle, Eye, Loader2 } from 'lucide-react';
import { useScanContext, ScanResult } from '../context/ScanContext';
import { analyzeContent } from '../lib/gemini';

export default function Dashboard() {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentResult, setCurrentResult] = useState<ScanResult | null>(null);
  
  const { scans, addScan } = useScanContext();
  const navigate = useNavigate();

  const totalScans = scans.length;
  const highRiskFound = scans.filter(s => s.verdict === 'HIGH').length;
  const safeMessages = scans.filter(s => s.verdict === 'SAFE').length;

  const handleScan = async (type: 'message' | 'url') => {
    if (!input.trim()) return;
    
    setLoading(true);
    setError(null);
    setCurrentResult(null);

    try {
      const result = await analyzeContent(input);
      const newScan = addScan({
        text: input,
        type,
        ...result
      });
      setCurrentResult(newScan);
      setInput('');
    } catch (err: any) {
      setError(err.message || 'An error occurred during analysis.');
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (verdict: string) => {
    switch (verdict) {
      case 'HIGH': return 'bg-[#C1121F]';
      case 'MEDIUM': return 'bg-[#D48C00]';
      case 'LOW': return 'bg-[#2B9348]';
      case 'SAFE': return 'bg-emerald-600';
      default: return 'bg-gray-500';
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
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
            <Search className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-500">Total Scans</p>
            <p className="text-3xl font-bold text-gray-900">{totalScans}</p>
          </div>
        </div>
        
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center text-red-600">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-500">High Risk Found</p>
            <p className="text-3xl font-bold text-gray-900">{highRiskFound}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-green-600">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-500">Safe Messages</p>
            <p className="text-3xl font-bold text-gray-900">{safeMessages}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <h2 className="text-xl font-bold text-gray-900 mb-6 font-serif">Check Scam Risk</h2>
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
          <div className="flex gap-4">
            <button 
              onClick={() => handleScan('message')}
              disabled={loading || !input.trim()}
              className="flex-1 py-3 px-6 bg-[#000080] hover:bg-blue-900 disabled:bg-blue-300 text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Scan Message'}
            </button>
            <button 
              onClick={() => handleScan('url')}
              disabled={loading || !input.trim()}
              className="flex-1 py-3 px-6 bg-white border border-gray-300 hover:bg-gray-50 disabled:bg-gray-100 text-gray-900 font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Scan URL'}
            </button>
          </div>
        </div>
      </div>

      {currentResult && (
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
      )}

      <div className="space-y-4">
        <h2 className="text-xl font-bold text-gray-900 font-serif uppercase tracking-wider">Recent Results</h2>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {scans.length === 0 ? (
            <div className="p-8 text-center text-gray-500">No scans yet. Try scanning a message above!</div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="p-4 text-sm font-bold text-gray-900">Message</th>
                  <th className="p-4 text-sm font-bold text-gray-900 text-center">Risk</th>
                  <th className="p-4 text-sm font-bold text-gray-900 text-center">Date</th>
                  <th className="p-4 text-sm font-bold text-gray-900 text-center">View</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {scans.slice(0, 5).map((scan) => (
                  <tr key={scan.id} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4 text-sm font-semibold text-gray-900 truncate max-w-[200px]">
                      {scan.title}
                    </td>
                    <td className="p-4 text-center">
                      <span className={`inline-flex items-center px-3 py-1 rounded-md text-xs font-bold text-white ${getRiskColor(scan.verdict)}`}>
                        {scan.verdict === 'SAFE' ? 'Safe' : scan.verdict.charAt(0) + scan.verdict.slice(1).toLowerCase()}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-gray-900 text-center font-medium">
                      {new Date(scan.date).toLocaleDateString()}
                    </td>
                    <td className="p-4 text-center">
                      <button 
                        onClick={() => navigate('/scan', { state: { scanId: scan.id } })}
                        className="text-gray-500 hover:text-gray-900"
                      >
                        <Eye className="w-5 h-5 mx-auto" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
