import React, { useState, useMemo, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, Legend } from 'recharts';
import { FilterState, LinkData, ChartDataPoint } from '../types';
import { api } from '../services/apiService';

interface DashboardProps {
  links: LinkData[];
}

type SortField = 'clicks' | 'createdAt' | 'expiresAt';
type SortDirection = 'asc' | 'desc';

const COLORS = ['#00f3ff', '#bc13fe', '#8a2be2', '#0aff00'];

const isLinkExpired = (link: LinkData) => {
  if (!link.expiresAt) return false;
  return new Date(link.expiresAt) < new Date();
};

export const Dashboard: React.FC<DashboardProps> = ({ links }) => {
  const [filters, setFilters] = useState<FilterState>({
    timeRange: '7d',
    country: 'All',
    os: 'All'
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedLinkId, setExpandedLinkId] = useState<string | null>(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);
  const [analyticsData, setAnalyticsData] = useState<{
    timeSeries: ChartDataPoint[];
    countries: { name: string; value: number }[];
    os: { name: string; value: number }[];
  } | null>(null);
  
  // Sorting State
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  // Fetch Analytics whenever time range changes
  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoadingAnalytics(true);
      const data = await api.getDashboardAnalytics(filters.timeRange);
      setAnalyticsData(data);
      setLoadingAnalytics(false);
    };
    fetchAnalytics();
  }, [filters.timeRange]);

  // Calculate dynamic stats from local links
  const totalClicks = useMemo(() => links.reduce((acc, link) => acc + link.clicks, 0), [links]);
  const activeLinksCount = useMemo(() => links.filter(link => link.active && !isLinkExpired(link)).length, [links]);
  const uniqueUsersCount = useMemo(() => Math.floor(totalClicks * 0.75) + 120, [totalClicks]);

  const filteredLinks = useMemo(() => {
    let result = links.filter(link => 
        link.slug.toLowerCase().includes(searchQuery.toLowerCase()) || 
        link.originalUrl.toLowerCase().includes(searchQuery.toLowerCase()) ||
        link.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    return result.sort((a, b) => {
        let valA: any = a[sortField];
        let valB: any = b[sortField];

        if (sortField === 'expiresAt') {
            valA = valA ? new Date(valA).getTime() : (sortDirection === 'asc' ? Infinity : -Infinity);
            valB = valB ? new Date(valB).getTime() : (sortDirection === 'asc' ? Infinity : -Infinity);
        }

        if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
        if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
        return 0;
    });
  }, [links, searchQuery, sortField, sortDirection]);

  return (
    <div className="p-6 space-y-6 animate-fade-in pb-20">
      
      {/* Header & Filters */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
           <h2 className="text-2xl font-bold text-white tracking-wide">Dashboard</h2>
           <p className="text-gray-400 text-sm">Overview of your link performance</p>
        </div>
       
        <div className="flex flex-wrap gap-3">
          <select 
            className="bg-dark-card border border-white/10 text-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-neon-blue transition-colors"
            value={filters.timeRange}
            onChange={(e) => setFilters(prev => ({...prev, timeRange: e.target.value as any}))}
          >
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 3 Months</option>
          </select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-neon-blue/10 rounded-full blur-2xl -mr-10 -mt-10 group-hover:bg-neon-blue/20 transition-all"></div>
            <h3 className="text-gray-400 text-sm font-medium mb-1">Total Clicks</h3>
            <div className="text-3xl font-bold text-white">{totalClicks.toLocaleString()}</div>
            <div className="text-neon-blue text-xs mt-2 flex items-center gap-1">
                <span>↑ 12%</span> <span className="text-gray-500">vs last period</span>
            </div>
        </div>
        
        <div className="glass-panel p-6 rounded-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-neon-pink/10 rounded-full blur-2xl -mr-10 -mt-10 group-hover:bg-neon-pink/20 transition-all"></div>
            <h3 className="text-gray-400 text-sm font-medium mb-1">Active Links</h3>
            <div className="text-3xl font-bold text-white">{activeLinksCount.toLocaleString()}</div>
             <div className="text-neon-pink text-xs mt-2 flex items-center gap-1">
                <span>↑ {links.length > 0 ? '1' : '0'} new</span> <span className="text-gray-500">recently added</span>
            </div>
        </div>

        <div className="glass-panel p-6 rounded-xl relative overflow-hidden group">
             <div className="absolute top-0 right-0 w-24 h-24 bg-neon-green/10 rounded-full blur-2xl -mr-10 -mt-10 group-hover:bg-neon-green/20 transition-all"></div>
            <h3 className="text-gray-400 text-sm font-medium mb-1">Unique Users</h3>
            <div className="text-3xl font-bold text-white">{uniqueUsersCount.toLocaleString()}</div>
             <div className="text-neon-green text-xs mt-2 flex items-center gap-1">
                <span>↑ 8%</span> <span className="text-gray-500">retention</span>
            </div>
        </div>
      </div>

      {/* Main Chart */}
      <div className="glass-panel p-6 rounded-xl border border-white/5 relative">
        <h3 className="text-lg font-semibold text-white mb-6">Traffic Overview</h3>
        {loadingAnalytics && (
          <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px] z-10 flex items-center justify-center rounded-xl">
            <div className="flex gap-1">
              <div className="w-1.5 h-6 bg-neon-blue animate-bounce"></div>
              <div className="w-1.5 h-6 bg-neon-purple animate-bounce [animation-delay:0.2s]"></div>
              <div className="w-1.5 h-6 bg-neon-pink animate-bounce [animation-delay:0.4s]"></div>
            </div>
          </div>
        )}
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={analyticsData?.timeSeries || []}>
              <defs>
                <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00f3ff" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#00f3ff" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#bc13fe" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#bc13fe" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
              <XAxis dataKey="name" stroke="#666" tick={{fill: '#888', fontSize: 12}} tickLine={false} axisLine={false} />
              <YAxis stroke="#666" tick={{fill: '#888', fontSize: 12}} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0f0f13', borderColor: '#333', color: '#fff' }}
                itemStyle={{ color: '#fff' }}
              />
              <Area type="monotone" dataKey="clicks" stroke="#00f3ff" strokeWidth={2} fillOpacity={1} fill="url(#colorClicks)" />
              <Area type="monotone" dataKey="users" stroke="#bc13fe" strokeWidth={2} fillOpacity={1} fill="url(#colorUsers)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Secondary Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* OS Distribution */}
        <div className="glass-panel p-6 rounded-xl border border-white/5">
          <h3 className="text-lg font-semibold text-white mb-4">Device / OS</h3>
          <div className="h-[250px] flex items-center justify-center">
             <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analyticsData?.os || []}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    fill="#8884d8"
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {(analyticsData?.os || []).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#0f0f13', borderColor: '#333', borderRadius: '8px' }} />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
             </ResponsiveContainer>
          </div>
        </div>

        {/* Country Distribution */}
        <div className="glass-panel p-6 rounded-xl border border-white/5">
           <h3 className="text-lg font-semibold text-white mb-4">Top Countries</h3>
           <div className="h-[250px]">
             <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analyticsData?.countries || []} layout="vertical">
                   <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#333" />
                   <XAxis type="number" stroke="#666" hide />
                   <YAxis dataKey="name" type="category" stroke="#888" width={80} tick={{fill: '#aaa'}} />
                   <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{ backgroundColor: '#0f0f13', borderColor: '#333' }} />
                   <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                      {(analyticsData?.countries || []).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                   </Bar>
                </BarChart>
             </ResponsiveContainer>
           </div>
        </div>
      </div>
    </div>
  );
};
