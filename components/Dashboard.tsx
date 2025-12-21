import React, { useState, useMemo, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, Legend } from 'recharts';
import { FilterState, LinkData, ChartDataPoint } from '../types';
import { api } from '../services/apiService';

interface DashboardProps {
  links: LinkData[];
}

const COLORS = ['#00f3ff', '#bc13fe', '#8a2be2', '#0aff00', '#ffaa00'];

const CustomPieTooltip = ({ active, payload, total }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const percentage = ((data.value / total) * 100).toFixed(1);
    return (
      <div className="bg-dark-card border border-white/10 p-3 rounded-xl shadow-2xl backdrop-blur-md">
        <p className="text-xs font-bold text-white mb-1">{data.name}</p>
        <p className="text-[10px] text-neon-blue">{data.value.toLocaleString()} Clicks</p>
        <p className="text-[10px] text-gray-400">Share: {percentage}%</p>
      </div>
    );
  }
  return null;
};

export const Dashboard: React.FC<DashboardProps> = ({ links }) => {
  const [filters, setFilters] = useState<FilterState>({
    timeRange: '7d',
    country: 'All',
    os: 'All'
  });
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);
  const [analyticsData, setAnalyticsData] = useState<{
    timeSeries: ChartDataPoint[];
    countries: { name: string; value: number }[];
    os: { name: string; value: number }[];
  } | null>(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoadingAnalytics(true);
      const data = await api.getDashboardAnalytics(filters.timeRange);
      setAnalyticsData(data);
      setLoadingAnalytics(false);
    };
    fetchAnalytics();
  }, [filters.timeRange]);

  const totalClicks = useMemo(() => links.reduce((acc, link) => acc + link.clicks, 0), [links]);
  const activeLinksCount = useMemo(() => links.filter(link => link.active).length, [links]);
  const uniqueUsersCount = useMemo(() => Math.floor(totalClicks * 0.72) + 42, [totalClicks]);

  const topLinks = useMemo(() => {
    return [...links]
      .sort((a, b) => b.clicks - a.clicks)
      .slice(0, 10);
  }, [links]);

  const maxClicksInTop = topLinks.length > 0 ? Math.max(...topLinks.map(l => l.clicks)) : 1;

  const osTotal = useMemo(() => {
    return analyticsData?.os.reduce((sum, item) => sum + item.value, 0) || 1;
  }, [analyticsData]);

  // Render labels for Pie Chart
  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, index, name }: any) => {
    const RADIAN = Math.PI / 180;
    const radius = outerRadius * 1.3;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text 
        x={x} 
        y={y} 
        fill="#888" 
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
        className="text-[10px] font-medium"
      >
        {`${name} (${(percent * 100).toFixed(0)}%)`}
      </text>
    );
  };

  return (
    <div className="p-4 md:p-6 space-y-6 animate-fade-in pb-24">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
           <h2 className="text-2xl font-bold text-white tracking-tight">Analytics Command</h2>
           <p className="text-gray-400 text-xs">Real-time performance across {links.length} links</p>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
            <select 
              className="flex-1 md:flex-none bg-dark-card border border-white/10 text-white rounded-xl px-4 py-2 text-xs focus:ring-1 focus:ring-neon-blue outline-none"
              value={filters.timeRange}
              onChange={(e) => setFilters(prev => ({...prev, timeRange: e.target.value as any}))}
            >
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
            </select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Total Clicks', value: totalClicks, color: 'neon-blue', trend: '+14.2%', up: true },
          { label: 'Active Links', value: activeLinksCount, color: 'neon-pink', trend: '+2', up: true },
          { label: 'Unique Users', value: uniqueUsersCount, color: 'neon-green', trend: '+8.1%', up: true }
        ].map((stat, idx) => (
          <div key={idx} className="glass-panel p-5 rounded-2xl border border-white/5 relative overflow-hidden group">
            <div className={`absolute top-0 right-0 w-20 h-20 bg-${stat.color}/5 blur-2xl rounded-full -mr-10 -mt-10`}></div>
            <div className="flex justify-between items-start mb-2">
                <span className="text-[10px] uppercase font-bold text-gray-500 tracking-widest">{stat.label}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${stat.up ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                    {stat.trend} {stat.up ? '↑' : '↓'}
                </span>
            </div>
            <div className="text-3xl font-bold text-white tabular-nums">{stat.value.toLocaleString()}</div>
          </div>
        ))}
      </div>

      {/* Traffic Trends Chart */}
      <div className="glass-panel p-5 md:p-6 rounded-2xl border border-white/5 relative">
        <div className="flex items-center justify-between mb-8">
            <h3 className="text-sm font-bold text-white uppercase tracking-widest">Traffic Velocity</h3>
            <div className="flex gap-4">
                <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-neon-blue"></div>
                    <span className="text-[10px] text-gray-400">Total Activity</span>
                </div>
            </div>
        </div>
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={analyticsData?.timeSeries || []}>
              <defs>
                <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00f3ff" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#00f3ff" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
              <XAxis dataKey="name" stroke="#333" fontSize={10} axisLine={false} tickLine={false} />
              <YAxis stroke="#333" fontSize={10} axisLine={false} tickLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0f0f13', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', fontSize: '10px' }}
                itemStyle={{ color: '#00f3ff' }}
              />
              <Area type="monotone" dataKey="clicks" stroke="#00f3ff" strokeWidth={3} fillOpacity={1} fill="url(#colorClicks)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top 10 Links Leaderboard */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5">
            <h3 className="text-sm font-bold text-white mb-6 uppercase tracking-widest">Top 10 Performance</h3>
            <div className="space-y-5 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {topLinks.length === 0 ? (
                    <p className="text-center text-gray-500 text-xs py-10">No link data available</p>
                ) : (
                    topLinks.map((link, i) => (
                        <div key={link.id} className="group cursor-default">
                            <div className="flex justify-between items-end mb-1.5">
                                <div className="flex items-center gap-2 overflow-hidden">
                                    <span className="text-[10px] font-bold text-gray-600 font-mono">#{i+1}</span>
                                    <span className="text-xs text-white font-medium truncate">{link.domain}/{link.slug}</span>
                                </div>
                                <span className="text-xs font-bold text-neon-blue font-mono">{link.clicks.toLocaleString()}</span>
                            </div>
                            <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                                <div 
                                    className="h-full bg-gradient-to-r from-neon-blue to-neon-purple transition-all duration-1000" 
                                    style={{ width: `${(link.clicks / maxClicksInTop) * 100}%` }}
                                ></div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>

        {/* Device & OS Mix */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col min-h-[400px]">
          <h3 className="text-sm font-bold text-white mb-6 uppercase tracking-widest">Device Mix</h3>
          <div className="flex-1 h-[300px] relative">
             <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie 
                    data={analyticsData?.os || []} 
                    innerRadius={60} 
                    outerRadius={85} 
                    paddingAngle={8} 
                    dataKey="value"
                    stroke="none"
                    labelLine={true}
                    label={renderCustomizedLabel}
                  >
                    {(analyticsData?.os || []).map((_, index) => (
                        <Cell key={index} fill={COLORS[index % COLORS.length]} className="hover:opacity-80 transition-opacity outline-none" />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomPieTooltip total={osTotal} />} />
                  <Legend 
                    verticalAlign="bottom" 
                    height={36} 
                    iconType="circle" 
                    formatter={(value) => <span className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">{value}</span>}
                  />
                </PieChart>
             </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
