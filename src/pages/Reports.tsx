import { Download, Search, AlertTriangle, Zap, CheckCircle2 } from 'lucide-react';
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useScanContext } from '../context/ScanContext';

export default function Reports() {
  const { scans } = useScanContext();

  // Calculate stats
  const totalScans = scans.length;
  const highRiskCount = scans.filter(s => s.verdict === 'HIGH').length;
  const mediumRiskCount = scans.filter(s => s.verdict === 'MEDIUM').length;
  const lowRiskCount = scans.filter(s => s.verdict === 'LOW').length;
  const safeCount = scans.filter(s => s.verdict === 'SAFE').length;

  const pieData = [
    { name: 'High Risk', value: highRiskCount, color: '#C1121F' },
    { name: 'Medium Risk', value: mediumRiskCount, color: '#D48C00' },
    { name: 'Low Risk', value: lowRiskCount, color: '#2B9348' },
    { name: 'Safe', value: safeCount, color: '#059669' },
  ].filter(item => item.value > 0);

  // Calculate scans over time (last 7 days)
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return d.toLocaleDateString('en-US', { weekday: 'short' });
  }).reverse();

  const lineData = last7Days.map(day => {
    const count = scans.filter(scan => {
      const scanDate = new Date(scan.date).toLocaleDateString('en-US', { weekday: 'short' });
      return scanDate === day;
    }).length;
    return { name: day, scans: count };
  });

  // Calculate scam types
  const scamTypeCounts: Record<string, number> = {};
  scans.forEach(scan => {
    if (scan.scamType && scan.scamType !== 'None') {
      scamTypeCounts[scan.scamType] = (scamTypeCounts[scan.scamType] || 0) + 1;
    }
  });

  const totalScams = Object.values(scamTypeCounts).reduce((a, b) => a + b, 0);

  const topScams = Object.entries(scamTypeCounts)
    .map(([name, count]) => ({ 
      name, 
      count,
      percentage: totalScams > 0 ? Math.round((count / totalScams) * 100) : 0,
      color: '#C1121F' // Default color, could be dynamic
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);

  // Add colors to top scams
  const scamColors = ['#C1121F', '#D48C00', '#1A3673', '#2B9348'];
  topScams.forEach((scam, index) => {
    scam.color = scamColors[index % scamColors.length];
  });

  const handleExportReport = () => {
    if (scans.length === 0) return;
    
    const reportContent = `
CGuard Scan Report
Generated: ${new Date().toLocaleString()}
Total Scans: ${totalScans}

Risk Distribution:
High Risk: ${highRiskCount}
Medium Risk: ${mediumRiskCount}
Low Risk: ${lowRiskCount}
Safe: ${safeCount}

Top Scam Types:
${topScams.map(st => `${st.name}: ${st.count} (${st.percentage}%)`).join('\n')}

Recent Scans:
${scans.slice(0, 10).map(s => `- [${s.verdict}] ${s.title} (${new Date(s.date).toLocaleDateString()})`).join('\n')}
    `.trim();

    const blob = new Blob([reportContent], { type: 'text/plain;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'cguard_report.txt');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-gray-900 font-serif">Reports</h1>
          <p className="text-gray-500 font-medium">Analyze scam detection trends and statistics</p>
        </div>
        <button 
          onClick={handleExportReport}
          disabled={scans.length === 0}
          className="flex items-center gap-2 py-2 px-4 bg-gray-100 border border-gray-200 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed text-gray-900 font-medium rounded-lg transition-colors"
        >
          <Download className="w-4 h-4" />
          Export Report
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-[#0000CD] rounded-xl p-4 shadow-md flex items-center gap-4 text-white">
          <div className="w-10 h-10 bg-blue-500/30 rounded-full flex items-center justify-center">
            <Search className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold opacity-80">Total Scans</p>
            <p className="text-2xl font-bold">{totalScans}</p>
          </div>
        </div>
        
        <div className="bg-[#C1121F] rounded-xl p-4 shadow-md flex items-center gap-4 text-white">
          <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold opacity-80">High Risk</p>
            <p className="text-2xl font-bold">{highRiskCount}</p>
          </div>
        </div>

        <div className="bg-[#D48C00] rounded-xl p-4 shadow-md flex items-center gap-4 text-white">
          <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold opacity-80">Medium Risk</p>
            <p className="text-2xl font-bold">{mediumRiskCount}</p>
          </div>
        </div>

        <div className="bg-[#00A300] rounded-xl p-4 shadow-md flex items-center gap-4 text-white">
          <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold opacity-80">Low/Safe</p>
            <p className="text-2xl font-bold">{lowRiskCount + safeCount}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-bold text-gray-900 font-serif mb-6">Risk Distribution</h2>
          <div className="flex flex-col md:flex-row items-center justify-center gap-8">
            <div className="w-48 h-48 relative">
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                      stroke="none"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-gray-400 text-sm">No data</div>
              )}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xs font-bold text-gray-500">Risk</span>
                <span className="text-xs font-bold text-gray-500">Distribution</span>
              </div>
            </div>
            <div className="space-y-3">
              {pieData.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-sm font-bold text-gray-900">{item.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-gray-900 font-serif">Scans Over Time</h2>
            <select className="text-xs border border-gray-200 rounded-md py-1 px-2 text-gray-500">
              <option>Last 7 days</option>
            </select>
          </div>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lineData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9ca3af' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9ca3af' }} />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="scans" 
                  stroke="#4361EE" 
                  strokeWidth={2} 
                  dot={{ r: 4, fill: '#fff', stroke: '#4361EE', strokeWidth: 2 }} 
                  activeDot={{ r: 6 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-bold text-gray-900 font-serif">Top Detected Scam Types</h2>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {topScams.length > 0 ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="p-4 text-sm font-bold text-gray-900 w-1/3">Message</th>
                  <th className="p-4 text-sm font-bold text-gray-900 w-1/6">Percentage</th>
                  <th className="p-4 text-sm font-bold text-gray-900 w-1/2"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {topScams.map((scam) => (
                  <tr key={scam.name} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4 text-sm font-bold text-gray-900">{scam.name}</td>
                    <td className="p-4 text-sm font-bold text-gray-900">{scam.percentage}%</td>
                    <td className="p-4">
                      <div className="flex items-center gap-4">
                        <div className="flex-1 h-3 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className="h-full rounded-full" 
                            style={{ width: `${scam.percentage}%`, backgroundColor: scam.color }}
                          />
                        </div>
                        <span className="text-sm font-bold text-gray-900 w-8">{scam.percentage}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="p-8 text-center text-gray-500">No scam types detected yet.</div>
          )}
        </div>
      </div>
    </div>
  );
}
