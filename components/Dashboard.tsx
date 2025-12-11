import React, { useState, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, Legend } from 'recharts';
import { FilterState, LinkData } from '../types';

interface DashboardProps {
  links: LinkData[];
}

type SortField = 'clicks' | 'createdAt' | 'expiresAt';
type SortDirection = 'asc' | 'desc';

// Mock Data for charts (visualizing trends)
const data7d = Array.from({ length: 7 }, (_, i) => ({
  name: `Day ${i + 1}`,
  clicks: Math.floor(Math.random() * 500) + 100,
  users: Math.floor(Math.random() * 300) + 50,
}));

const data30d = Array.from({ length: 30 }, (_, i) => ({
  name: `${i + 1}`,
  clicks: Math.floor(Math.random() * 1200) + 300,
  users: Math.floor(Math.random() * 800) + 100,
}));

const countryData = [
  { name: 'USA', value: 400 },
  { name: 'India', value: 300 },
  { name: 'UK', value: 300 },
  { name: 'Germany', value: 200 },
];

const osData = [
  { name: 'Windows', value: 45 },
  { name: 'iOS', value: 30 },
  { name: 'Android', value: 15 },
  { name: 'MacOS', value: 10 },
];

const COLORS = ['#00f3ff', '#bc13fe', '#8a2be2', '#0aff00'];

// Helper to generate consistent mock sub-data based on ID
const getSubAnalytics = (id: string) => {
  const seed = id.charCodeAt(0) || 0;
  return {
    countries: [
      { name: 'USA', value: 20 + (seed % 50) },
      { name: 'UK', value: 10 + (seed % 30) },
      { name: 'IND', value: 5 + (seed % 40) },
      { name: 'DE', value: 5 + (seed % 20) },
    ],
    devices: [
      { name: 'Mobile', value: 40 + (seed % 30) },
      { name: 'Desktop', value: 20 + (seed % 30) },
      { name: 'Tablet', value: 5 + (seed % 10) },
    ]
  };
};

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
  
  // Sorting State
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  const chartData = filters.timeRange === '7d' ? data7d : data30d;

  // Calculate dynamic stats from props
  const totalClicks = useMemo(() => links.reduce((acc, link) => acc + link.clicks, 0), [links]);
  const activeLinksCount = useMemo(() => links.filter(link => link.active && !isLinkExpired(link)).length, [links]);
  // Estimate unique users for demo purposes (e.g., ~75% of clicks are unique)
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

        // Handle Expiration: Put null/undefined last or first depending on preference. Here treating undefined as future infinity for sorting
        if (sortField === 'expiresAt') {
            valA = valA ? new Date(valA).getTime() : (sortDirection === 'asc' ? Infinity : -Infinity);
            valB = valB ? new Date(valB).getTime() : (sortDirection === 'asc' ? Infinity : -Infinity);
        }

        if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
        if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
        return 0;
    });
  }, [links, searchQuery, sortField, sortDirection]);

  const toggleExpand = (id: string) => {
    setExpandedLinkId(expandedLinkId === id ? null : id);
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
        setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
        setSortField(field);
        setSortDirection('desc'); // Default to desc for new fields usually
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
      if (sortField !== field) return <span className="text-gray-600 opacity-50 text-[10px]">↕</span>;
      return <span className="text-neon-blue text-xs">{sortDirection === 'asc' ? '↑' : '↓'}</span>;
  };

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

          <select 
             className="bg-dark-card border border-white/10 text-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-neon-purple transition-colors"
             value={filters.country}
             onChange={(e) => setFilters(prev => ({...prev, country: e.target.value}))}
          >
            <option value="All">All Countries</option>
            <option value="USA">USA</option>
            <option value="India">India</option>
            <option value="UK">UK</option>
          </select>

           <select 
             className="bg-dark-card border border-white/10 text-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-neon-green transition-colors"
             value={filters.os}
             onChange={(e) => setFilters(prev => ({...prev, os: e.target.value}))}
          >
            <option value="All">All OS</option>
            <option value="iOS">iOS</option>
            <option value="Android">Android</option>
            <option value="Windows">Windows</option>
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
      <div className="glass-panel p-6 rounded-xl border border-white/5">
        <h3 className="text-lg font-semibold text-white mb-6">Traffic Overview</h3>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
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
          <h3 className="text-lg font-semibold text-white mb-4">Global Device / OS</h3>
          <div className="h-[250px] flex items-center justify-center">
             <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={osData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    fill="#8884d8"
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {osData.map((entry, index) => (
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
                <BarChart data={countryData} layout="vertical">
                   <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#333" />
                   <XAxis type="number" stroke="#666" hide />
                   <YAxis dataKey="name" type="category" stroke="#888" width={80} tick={{fill: '#aaa'}} />
                   <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{ backgroundColor: '#0f0f13', borderColor: '#333' }} />
                   <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                      {countryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                   </Bar>
                </BarChart>
             </ResponsiveContainer>
           </div>
        </div>
      </div>

      {/* Detailed Link Report with Search */}
      <div className="glass-panel p-6 rounded-xl border border-white/5 mt-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <h3 className="text-lg font-semibold text-white">Detailed Link Report</h3>
          <div className="relative w-full md:w-64">
             <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
             </div>
             <input 
               type="text" 
               placeholder="Search links, tags..."
               className="bg-dark-bg border border-white/10 text-sm rounded-lg pl-9 pr-4 py-2 w-full focus:outline-none focus:border-neon-blue text-white placeholder-gray-600"
               value={searchQuery}
               onChange={(e) => setSearchQuery(e.target.value)}
             />
          </div>
        </div>

        <div className="overflow-x-auto min-h-[400px]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10">
                <th className="pb-3 pl-4 text-sm font-medium text-gray-400">Link Info</th>
                <th className="pb-3 text-sm font-medium text-gray-400">Tags</th>
                <th 
                    className="pb-3 text-sm font-medium text-gray-400 cursor-pointer hover:text-white transition-colors select-none"
                    onClick={() => handleSort('clicks')}
                >
                    <div className="flex items-center gap-1">
                        Clicks <SortIcon field="clicks" />
                    </div>
                </th>
                <th 
                    className="pb-3 text-sm font-medium text-gray-400 cursor-pointer hover:text-white transition-colors select-none"
                    onClick={() => handleSort('createdAt')}
                >
                    <div className="flex items-center gap-1">
                        Created <SortIcon field="createdAt" />
                    </div>
                </th>
                <th 
                    className="pb-3 text-sm font-medium text-gray-400 cursor-pointer hover:text-white transition-colors select-none"
                    onClick={() => handleSort('expiresAt')}
                >
                    <div className="flex items-center gap-1">
                        Expires <SortIcon field="expiresAt" />
                    </div>
                </th>
                <th className="pb-3 text-sm font-medium text-gray-400 text-right pr-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredLinks.map(link => {
                const expired = isLinkExpired(link);
                const isExpanded = expandedLinkId === link.id;
                const linkColor = link.style?.color || '#00f3ff';
                const linkIcon = link.style?.icon;
                const domain = link.domain || 'neon.link';
                const subAnalytics = getSubAnalytics(link.id);

                return (
                  <React.Fragment key={link.id}>
                    <tr 
                      className={`group hover:bg-white/5 transition-colors cursor-pointer ${isExpanded ? 'bg-white/5' : ''}`}
                      onClick={() => toggleExpand(link.id)}
                    >
                      <td className="py-4 pl-4 pr-4">
                        <div className="flex items-center gap-3">
                          {linkIcon && <span className="text-lg">{linkIcon}</span>}
                          <div>
                            <div className="font-mono text-sm font-bold" style={{ color: linkColor }}>{domain}/{link.slug}</div>
                            <div className="text-xs text-gray-500 truncate max-w-[200px]">{link.originalUrl}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 pr-4">
                        <div className="flex flex-wrap gap-1">
                          {link.tags?.map((tag, i) => (
                            <span key={i} className="text-[10px] bg-white/5 text-gray-300 px-1.5 py-0.5 rounded border border-white/10">
                              #{tag}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-4 pr-4 relative">
                        {/* Hover Tooltip Logic: Group needed for hover effect */}
                        <div className="group/tooltip inline-block relative">
                            <span className="text-white font-medium border-b border-dashed border-gray-600 pb-0.5">{link.clicks.toLocaleString()}</span>
                            
                            {/* Tooltip Popup */}
                            <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-48 bg-dark-card border border-white/10 shadow-xl rounded-lg p-3 z-50 opacity-0 group-hover/tooltip:opacity-100 pointer-events-none transition-opacity duration-200">
                                <h5 className="text-[10px] text-gray-400 uppercase font-semibold mb-2 border-b border-white/10 pb-1">Quick Breakdown</h5>
                                <div className="space-y-2">
                                    <div className="flex justify-between text-xs">
                                        <span className="text-gray-500">Top Country</span>
                                        <span className="text-white">{subAnalytics.countries[0].name} ({subAnalytics.countries[0].value}%)</span>
                                    </div>
                                    <div className="flex justify-between text-xs">
                                        <span className="text-gray-500">Top OS</span>
                                        <span className="text-white">{subAnalytics.devices[0].name} ({subAnalytics.devices[0].value}%)</span>
                                    </div>
                                </div>
                                {/* Arrow */}
                                <div className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-dark-card"></div>
                            </div>
                        </div>
                      </td>
                      <td className="py-4 pr-4 text-xs text-gray-400">
                          {new Date(link.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-4 pr-4 text-xs text-gray-400">
                          {link.expiresAt ? new Date(link.expiresAt).toLocaleDateString() : 'Never'}
                      </td>
                      <td className="py-4 pr-4 text-right">
                         <div className="flex items-center justify-end gap-2">
                            {expired ? (
                                <span className="text-xs bg-red-500/10 text-red-500 px-2 py-1 rounded border border-red-500/20">Expired</span>
                            ) : !link.active ? (
                                <span className="text-xs bg-gray-500/10 text-gray-500 px-2 py-1 rounded border border-gray-500/20">Disabled</span>
                            ) : (
                                <span className="text-xs bg-neon-green/10 text-neon-green px-2 py-1 rounded border border-neon-green/20">Active</span>
                            )}
                            <svg 
                                xmlns="http://www.w3.org/2000/svg" 
                                className={`h-4 w-4 text-gray-500 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} 
                                fill="none" 
                                viewBox="0 0 24 24" 
                                stroke="currentColor"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                         </div>
                      </td>
                    </tr>
                    {/* Expanded Content */}
                    {isExpanded && (
                      <tr className="bg-black/40 shadow-inner">
                        <td colSpan={6} className="p-0">
                           <div className="p-6 border-b border-white/5 animate-fade-in">
                              <h4 className="text-sm font-medium text-gray-400 mb-4 flex items-center gap-2">
                                <span className="text-neon-blue">Detailed Analytics</span>
                                <span className="text-gray-600">for {link.slug}</span>
                              </h4>
                              
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                  {/* Micro Chart: Top Locations */}
                                  <div>
                                      <h5 className="text-xs uppercase tracking-wider text-gray-500 mb-3">Top Locations</h5>
                                      <div className="space-y-2">
                                          {getSubAnalytics(link.id).countries.map((c, i) => (
                                              <div key={i} className="flex items-center gap-2 text-xs">
                                                  <span className="w-8 text-gray-400">{c.name}</span>
                                                  <div className="flex-1 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                                                      <div className="h-full bg-neon-purple" style={{ width: `${c.value}%` }}></div>
                                                  </div>
                                                  <span className="w-8 text-right text-white">{c.value}%</span>
                                              </div>
                                          ))}
                                      </div>
                                  </div>

                                   {/* Micro Chart: Device Types */}
                                   <div>
                                      <h5 className="text-xs uppercase tracking-wider text-gray-500 mb-3">Device Types</h5>
                                      <div className="space-y-2">
                                          {getSubAnalytics(link.id).devices.map((d, i) => (
                                              <div key={i} className="flex items-center gap-2 text-xs">
                                                  <span className="w-12 text-gray-400">{d.name}</span>
                                                  <div className="flex-1 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                                                      <div className="h-full bg-neon-blue" style={{ width: `${d.value}%` }}></div>
                                                  </div>
                                                  <span className="w-8 text-right text-white">{d.value}%</span>
                                              </div>
                                          ))}
                                      </div>
                                  </div>
                              </div>
                           </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
              {filteredLinks.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-gray-500 text-sm">
                    No links found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};