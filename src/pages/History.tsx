import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Download, Search, Eye } from 'lucide-react';
import { useScanContext } from '../context/ScanContext';

export default function History() {
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState('All');
  const { scans } = useScanContext();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const state = location.state as { search?: string } | null;
    if (state?.search) {
      setSearch(state.search);
      // Clear state so it doesn't persist on refresh
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const filteredScans = scans.filter((scan) => {
    const matchesSearch = scan.title.toLowerCase().includes(search.toLowerCase()) || 
                          scan.text.toLowerCase().includes(search.toLowerCase());
    const matchesRisk = riskFilter === 'All' || scan.verdict === riskFilter.toUpperCase();
    return matchesSearch && matchesRisk;
  });

  const handleExportCSV = () => {
    if (scans.length === 0) return;
    
    const headers = ['Date', 'Title', 'Risk Level', 'Scam Type', 'Action Taken'];
    const csvContent = [
      headers.join(','),
      ...filteredScans.map(scan => 
        [
          new Date(scan.date).toLocaleDateString(),
          `"${scan.title.replace(/"/g, '""')}"`,
          scan.verdict,
          scan.scamType,
          scan.actionTaken || 'None'
        ].join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'cguard_scan_history.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-gray-900 font-serif">History</h1>
        <p className="text-gray-500">Review all previously analyzed messages and links.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative flex-1 max-w-md w-full">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="block w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm placeholder-gray-400 transition-all"
            placeholder="Search Message or URL"
          />
        </div>
        
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:flex-none">
            <select 
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              className="appearance-none w-full bg-white border border-gray-200 rounded-xl py-3 pl-4 pr-10 text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="All">Risk: All</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
              <option value="Safe">Safe</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
            </div>
          </div>
          
          <button 
            onClick={handleExportCSV}
            disabled={filteredScans.length === 0}
            className="flex items-center justify-center gap-2 py-3 px-6 bg-white border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-gray-900 font-medium rounded-xl transition-colors"
          >
            Export CSV
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-bold text-gray-900 font-serif">Scan Results</h2>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {filteredScans.length === 0 ? (
            <div className="p-8 text-center text-gray-500">No scan history found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="p-4 text-sm font-bold text-gray-900">Message</th>
                    <th className="p-4 text-sm font-bold text-gray-900 text-center">Risk</th>
                    <th className="p-4 text-sm font-bold text-gray-900 text-center">Date</th>
                    <th className="p-4 text-sm font-bold text-gray-900 text-center">View</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredScans.map((scan) => (
                    <tr key={scan.id} className="hover:bg-gray-50 transition-colors">
                      <td className="p-4 text-sm font-semibold text-gray-900 truncate max-w-[300px]">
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
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
