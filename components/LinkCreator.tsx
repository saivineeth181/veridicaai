
import React, { useState, useMemo } from 'react';
import { generateSmartSlug, generateUrlInsights } from '../services/geminiService';
import { LinkData, User, LinkInsights } from '../types';

interface LinkCreatorProps {
  onAddLink: (link: LinkData) => void;
  recentLinks: LinkData[];
  onDeleteLink: (id: string) => void;
  onToggleLink: (id: string) => void;
  user: User; // Need user for limits
  onUseAiCredit: () => void; // Callback to decrement credits
}

const NEON_COLORS = [
  { name: 'Blue', value: '#00f3ff' },
  { name: 'Pink', value: '#bc13fe' },
  { name: 'Purple', value: '#8a2be2' },
  { name: 'Green', value: '#0aff00' },
  { name: 'Orange', value: '#ffaa00' }, 
];

const ICONS = ['🔗', '🔥', '⚡', '💡', '🚀', '⭐', '💎', '🛒', '🎓', '📱', '⏳', '🎁'];

const DOMAINS = ['neon.link', 'shrt.io', 'go.fast', 'custom'];

export const LinkCreator: React.FC<LinkCreatorProps> = ({ onAddLink, recentLinks, onDeleteLink, onToggleLink, user, onUseAiCredit }) => {
  const [url, setUrl] = useState('');
  const [slug, setSlug] = useState('');
  const [redirectApp, setRedirectApp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzingDeep, setAnalyzingDeep] = useState(false);
  const [insights, setInsights] = useState<LinkInsights | null>(null);

  const [tags, setTags] = useState<string[]>([]);
  const [currentTag, setCurrentTag] = useState('');
  const [expirationDate, setExpirationDate] = useState('');
  
  // Customization State
  const [selectedColor, setSelectedColor] = useState(NEON_COLORS[0].value);
  const [selectedIcon, setSelectedIcon] = useState(ICONS[0]);
  const [selectedDomain, setSelectedDomain] = useState(DOMAINS[0]);
  const [customDomain, setCustomDomain] = useState('');
  
  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'disabled' | 'expired' | 'expiring_soon'>('all');
  const [tagFilter, setTagFilter] = useState('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // QR Code State
  const [activeQrId, setActiveQrId] = useState<string | null>(null);

  const displayDomain = selectedDomain === 'custom' ? (customDomain || 'your.domain') : selectedDomain;
  const displaySlug = slug || 'xy7z9';

  // Check Limits
  const isLimitReached = user.tier === 'free' && user.usage.linksUsed >= user.usage.linksLimit;
  const isAiLimitReached = user.tier === 'free' && user.usage.aiRequestsUsed >= user.usage.aiRequestsLimit;

  const handleSmartGenerate = async () => {
    if (!url || isAiLimitReached) return;
    setAnalyzing(true);
    try {
      const result = await generateSmartSlug(url);
      setSlug(result.slug);
      setTags(result.tags);
      onUseAiCredit();
    } catch (e) {
      console.error(e);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDeepAnalysis = async () => {
      if (!url || isAiLimitReached) return;
      setAnalyzingDeep(true);
      try {
          const result = await generateUrlInsights(url);
          setInsights(result);
          onUseAiCredit();
      } catch (e) {
          console.error(e);
      } finally {
          setAnalyzingDeep(false);
      }
  };

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && currentTag.trim()) {
      e.preventDefault();
      if (!tags.includes(currentTag.trim())) {
        setTags([...tags, currentTag.trim()]);
      }
      setCurrentTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLimitReached) return;

    setLoading(true);
    
    // Simulate API call
    setTimeout(() => {
        const finalDomain = selectedDomain === 'custom' ? customDomain : selectedDomain;
        const newLink: LinkData = {
            id: Math.random().toString(36).substr(2, 9),
            originalUrl: url,
            slug: slug || Math.random().toString(36).substr(2, 5),
            domain: finalDomain,
            clicks: 0,
            redirectApp,
            createdAt: new Date().toISOString(),
            tags,
            active: true,
            expiresAt: expirationDate || undefined,
            style: {
              color: selectedColor,
              icon: selectedIcon
            },
            insights: insights || undefined
        };
        onAddLink(newLink);
        setLoading(false);
        // Reset form
        setUrl('');
        setSlug('');
        setTags([]);
        setRedirectApp(false);
        setExpirationDate('');
        setSelectedColor(NEON_COLORS[0].value);
        setSelectedIcon(ICONS[0]);
        setSelectedDomain(DOMAINS[0]);
        setCustomDomain('');
        setInsights(null);
    }, 600);
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const downloadQrCode = async (imageUrl: string, filename: string) => {
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading QR:', error);
    }
  };

  // Helper to check expiration status
  const getExpirationStatus = (dateStr?: string) => {
    if (!dateStr) return 'ok';
    const now = new Date();
    const exp = new Date(dateStr);
    const diffTime = exp.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffTime < 0) return 'expired';
    if (diffDays <= 3) return 'soon';
    return 'ok';
  };

  // Derive unique tags for filter dropdown
  const allAvailableTags = useMemo(() => {
    const unique = new Set<string>();
    recentLinks.forEach(link => link.tags?.forEach(tag => unique.add(tag)));
    return Array.from(unique);
  }, [recentLinks]);

  const filteredLinks = recentLinks.filter(link => {
    const status = getExpirationStatus(link.expiresAt);
    const linkDomain = link.domain || 'neon.link';
    
    // Search match
    const matchesSearch = 
      link.slug.toLowerCase().includes(searchQuery.toLowerCase()) || 
      link.originalUrl.toLowerCase().includes(searchQuery.toLowerCase()) ||
      linkDomain.toLowerCase().includes(searchQuery.toLowerCase()) ||
      link.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

    // Status match
    let matchesStatus = true;
    if (statusFilter === 'active') matchesStatus = link.active && status !== 'expired';
    if (statusFilter === 'disabled') matchesStatus = !link.active;
    if (statusFilter === 'expired') matchesStatus = status === 'expired';
    if (statusFilter === 'expiring_soon') matchesStatus = status === 'soon';

    // Tag match
    let matchesTag = true;
    if (tagFilter !== 'all') {
      matchesTag = link.tags?.includes(tagFilter) || false;
    }

    return matchesSearch && matchesStatus && matchesTag;
  });

  return (
    <div className="p-6 max-w-6xl mx-auto pb-20">
       <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center">
           <div>
              <h2 className="text-2xl font-bold text-white tracking-wide">Create New Link</h2>
              <p className="text-gray-400 text-sm">Shorten URLs and configure deep linking</p>
           </div>
           {isLimitReached && (
             <div className="mt-3 md:mt-0 px-4 py-2 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
                   <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <span className="text-red-400 text-sm font-medium">Link Limit Reached (Free Tier)</span>
             </div>
           )}
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form Section */}
          <div className="lg:col-span-2 glass-panel p-8 rounded-2xl border border-white/10 shadow-neon-blue/20 relative overflow-hidden">
            {isLimitReached && (
               <div className="absolute inset-0 bg-[#050505]/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center text-center p-6">
                   <div className="w-16 h-16 bg-gradient-to-br from-neon-purple to-neon-pink rounded-full flex items-center justify-center mb-4 shadow-neon-purple">
                       <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                       </svg>
                   </div>
                   <h3 className="text-2xl font-bold text-white mb-2">Unlock Unlimited Links</h3>
                   <p className="text-gray-400 max-w-md mb-6">You've hit the limit of 10 links on the Free plan. Upgrade to Pro to create unlimited links and track more clicks.</p>
                   <button className="bg-white text-black px-8 py-3 rounded-full font-bold hover:scale-105 transition-transform">
                       Upgrade to Pro
                   </button>
               </div>
            )}

            <form onSubmit={handleSubmit} className={`space-y-6 ${isLimitReached ? 'opacity-20 pointer-events-none' : ''}`}>
              
              {/* URL Input */}
              <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Destination URL</label>
                  <div className="relative">
                      <input 
                          type="url" 
                          required
                          placeholder="https://example.com/very-long-product-url"
                          className="w-full bg-dark-bg border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-neon-blue transition-colors placeholder-gray-600"
                          value={url}
                          onChange={(e) => setUrl(e.target.value)}
                      />
                      <div className="absolute right-2 top-2 flex gap-2">
                           <button
                              type="button"
                              onClick={handleSmartGenerate}
                              disabled={!url || analyzing || isAiLimitReached}
                              title={isAiLimitReached ? "AI Credit Limit Reached" : "Auto-generate slug"}
                              className={`text-xs px-3 py-1.5 rounded-lg transition-opacity flex items-center gap-1 ${isAiLimitReached ? 'bg-gray-800 text-gray-500 cursor-not-allowed' : 'bg-gradient-to-r from-neon-purple to-neon-pink text-white hover:opacity-90'}`}
                          >
                              {analyzing ? (
                                  <span className="animate-pulse">Analyzing...</span>
                              ) : (
                                  <>
                                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
                                      </svg>
                                      AI Slug
                                  </>
                              )}
                          </button>
                          
                          <button
                              type="button"
                              onClick={handleDeepAnalysis}
                              disabled={!url || analyzingDeep || isAiLimitReached}
                              title={isAiLimitReached ? "AI Credit Limit Reached" : "Analyze page content"}
                              className={`border text-xs px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 ${isAiLimitReached ? 'bg-gray-800 border-gray-700 text-gray-500 cursor-not-allowed' : 'bg-white/10 border-white/20 text-white hover:bg-white/20'}`}
                          >
                              {analyzingDeep ? (
                                  <span className="animate-pulse">Thinking...</span>
                              ) : (
                                  <>
                                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                      </svg>
                                      Analyze Impact
                                  </>
                              )}
                          </button>
                      </div>
                  </div>
                  {isAiLimitReached && (
                     <div className="mt-1 text-xs text-red-400 flex items-center gap-1">
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                        You have used all 10 free AI credits. <button type="button" className="underline hover:text-white">Upgrade</button>
                     </div>
                  )}
              </div>
              
              {/* Deep Analysis Result Card */}
              {insights && (
                <div className="bg-gradient-to-r from-gray-900 to-black rounded-xl p-5 border border-white/10 relative overflow-hidden animate-fade-in">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-neon-blue/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
                    
                    {/* Header with Safety Status */}
                    <div className="flex items-center justify-between mb-4 relative z-10">
                      <h4 className="text-sm font-bold text-white flex items-center gap-2">
                          <span className="text-neon-blue">✦</span> AI Pre-Flight Check
                      </h4>
                      <div className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-bold border ${
                        insights.safetyStatus === 'Safe' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 
                        insights.safetyStatus === 'Suspicious' ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' :
                        'bg-red-500/10 text-red-500 border-red-500/20'
                      }`}>
                         {insights.safetyStatus === 'Safe' ? (
                           <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                         ) : (
                           <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                         )}
                         {insights.safetyStatus}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10 mb-6">
                        <div className="flex flex-col items-center p-3 bg-white/5 rounded-lg border border-white/5">
                            <span className="text-xs text-gray-500 uppercase tracking-wider mb-2">Viral Score</span>
                            <div className="relative w-16 h-16 flex items-center justify-center">
                                <svg className="w-full h-full transform -rotate-90">
                                    <circle cx="32" cy="32" r="28" stroke="#333" strokeWidth="4" fill="transparent" />
                                    <circle 
                                        cx="32" cy="32" r="28" 
                                        stroke={insights.viralScore > 75 ? '#0aff00' : insights.viralScore > 50 ? '#00f3ff' : '#bc13fe'} 
                                        strokeWidth="4" 
                                        fill="transparent" 
                                        strokeDasharray={175} 
                                        strokeDashoffset={175 - (175 * insights.viralScore) / 100}
                                        className="transition-all duration-1000 ease-out"
                                    />
                                </svg>
                                <span className="absolute text-lg font-bold text-white">{insights.viralScore}</span>
                            </div>
                        </div>

                        <div className="flex flex-col items-center p-3 bg-white/5 rounded-lg border border-white/5 text-center">
                             <span className="text-xs text-gray-500 uppercase tracking-wider mb-2">Sentiment</span>
                             <div className={`text-xl font-bold mb-1 ${
                                 insights.sentiment === 'Positive' || insights.sentiment === 'Exciting' ? 'text-neon-green' : 
                                 insights.sentiment === 'Urgent' ? 'text-neon-pink' : 'text-neon-blue'
                             }`}>
                                 {insights.sentiment}
                             </div>
                             <div className="text-[10px] text-gray-400">Detected Tone</div>
                        </div>

                        <div className="flex flex-col items-center p-3 bg-white/5 rounded-lg border border-white/5 text-center">
                             <span className="text-xs text-gray-500 uppercase tracking-wider mb-2">Predicted CTR</span>
                             <div className="text-lg font-bold text-white mb-1">{insights.predictedCTR}</div>
                             <div className="text-[10px] text-gray-400">Estimated Engagement</div>
                        </div>
                    </div>
                    
                    {/* Context Summary */}
                    <div className="bg-white/5 p-3 rounded-lg border border-white/5 mb-4 relative z-10">
                        <span className="text-[10px] text-gray-500 uppercase tracking-wider block mb-1">Smart Summary</span>
                        <p className="text-xs text-gray-300 italic">"{insights.summary}"</p>
                    </div>

                    {/* Auto-Social Posts */}
                    {insights.socialPosts && insights.socialPosts.length > 0 && (
                      <div className="relative z-10">
                         <span className="text-[10px] text-gray-500 uppercase tracking-wider block mb-2">Auto-Generated Social Posts</span>
                         <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
                           {insights.socialPosts.map((post, idx) => (
                             <div key={idx} className="min-w-[200px] bg-white/5 border border-white/5 rounded-lg p-3 flex flex-col justify-between">
                                <div>
                                  <div className="flex items-center justify-between mb-2">
                                     <span className="text-xs font-bold text-neon-blue">{post.platform}</span>
                                  </div>
                                  <p className="text-[10px] text-gray-400 line-clamp-3 mb-2">{post.content}</p>
                                </div>
                                <button 
                                  onClick={() => copyToClipboard(post.content, `social-${idx}`)}
                                  className="text-[10px] flex items-center gap-1 text-gray-400 hover:text-white transition-colors"
                                >
                                  {copiedId === `social-${idx}` ? (
                                    <span className="text-neon-green">Copied!</span>
                                  ) : (
                                    <>
                                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
                                      Copy Post
                                    </>
                                  )}
                                </button>
                             </div>
                           ))}
                         </div>
                      </div>
                    )}

                    <div className="mt-4 pt-4 border-t border-white/5 text-[10px] text-gray-500 text-center relative z-10">
                        {insights.reason}
                    </div>
                </div>
              )}

              {/* Domain & Slug Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   {/* Custom Domain Selection */}
                  <div>
                       <label className="block text-sm font-medium text-gray-300 mb-2">Short Link Domain</label>
                       <div className="flex gap-2">
                           <select 
                             className="bg-dark-bg border border-white/10 rounded-xl px-3 py-3 text-white focus:outline-none focus:border-neon-blue transition-colors w-full"
                             value={selectedDomain}
                             onChange={(e) => setSelectedDomain(e.target.value)}
                           >
                              {DOMAINS.map(d => <option key={d} value={d}>{d}</option>)}
                           </select>
                       </div>
                       {selectedDomain === 'custom' && (
                         <input 
                           type="text"
                           placeholder="your-domain.com"
                           className="mt-2 w-full bg-dark-bg border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-neon-blue transition-colors"
                           value={customDomain}
                           onChange={(e) => setCustomDomain(e.target.value)}
                         />
                       )}
                  </div>

                  <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Custom Slug</label>
                      <div className="flex">
                          <span className="bg-white/5 border border-r-0 border-white/10 rounded-l-xl px-3 py-3 text-gray-500 text-sm flex items-center truncate max-w-[100px]">
                              {displayDomain}/
                          </span>
                          <input 
                              type="text" 
                              maxLength={8}
                              placeholder="xy7z9"
                              className="w-full bg-dark-bg border border-white/10 rounded-r-xl px-4 py-3 text-white focus:outline-none focus:border-neon-pink transition-colors tracking-widest uppercase"
                              value={slug}
                              onChange={(e) => setSlug(e.target.value)}
                          />
                      </div>
                  </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                     <label className="block text-sm font-medium text-gray-300 mb-2">Expiration (Optional)</label>
                     <input 
                         type="date"
                         className="w-full bg-dark-bg border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-neon-blue transition-colors [color-scheme:dark]"
                         value={expirationDate}
                         onChange={(e) => setExpirationDate(e.target.value)}
                         min={new Date().toISOString().split('T')[0]}
                     />
                 </div>
              </div>

              {/* Appearance Customization */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Neon Accent</label>
                      <div className="flex gap-3 bg-dark-bg border border-white/10 rounded-xl p-3">
                          {NEON_COLORS.map((c) => (
                            <button
                              key={c.value}
                              type="button"
                              onClick={() => setSelectedColor(c.value)}
                              className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${selectedColor === c.value ? 'border-white scale-110 shadow-lg' : 'border-transparent opacity-60 hover:opacity-100'}`}
                              style={{ backgroundColor: c.value, boxShadow: selectedColor === c.value ? `0 0 10px ${c.value}` : 'none' }}
                              title={c.name}
                            />
                          ))}
                      </div>
                  </div>
                  
                  <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Link Icon</label>
                      <div className="flex gap-2 bg-dark-bg border border-white/10 rounded-xl p-2 overflow-x-auto custom-scrollbar">
                          {ICONS.map((icon) => (
                              <button
                                  key={icon}
                                  type="button"
                                  onClick={() => setSelectedIcon(icon)}
                                  className={`min-w-[32px] h-8 flex items-center justify-center rounded-lg hover:bg-white/10 transition-colors ${selectedIcon === icon ? 'bg-white/10 text-white' : 'text-gray-500'}`}
                              >
                                  {icon}
                              </button>
                          ))}
                      </div>
                  </div>
              </div>

              {/* Tags Input */}
              <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Tags</label>
                  <div className="bg-dark-bg border border-white/10 rounded-xl px-4 py-3 flex flex-wrap gap-2 focus-within:border-neon-purple transition-colors">
                      {tags.map((tag, i) => (
                          <span key={i} className="text-xs bg-neon-purple/20 text-neon-purple px-2 py-1 rounded border border-neon-purple/30 flex items-center gap-1">
                              #{tag}
                              <button type="button" onClick={() => removeTag(tag)} className="hover:text-white">
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L10 8.586 5.707 4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                                  </svg>
                              </button>
                          </span>
                      ))}
                      <input 
                          type="text" 
                          placeholder={tags.length === 0 ? "Type tag & hit Enter..." : "Add another..."}
                          className="bg-transparent text-sm text-white focus:outline-none flex-1 min-w-[120px]"
                          value={currentTag}
                          onChange={(e) => setCurrentTag(e.target.value)}
                          onKeyDown={handleAddTag}
                      />
                  </div>
              </div>

              {/* Redirect Checkbox */}
              <div className="flex items-center">
                  <label className="flex items-center gap-3 cursor-pointer group p-3 rounded-xl hover:bg-white/5 transition-colors w-full border border-transparent hover:border-white/5">
                      <div className="relative">
                          <input 
                              type="checkbox" 
                              className="peer sr-only"
                              checked={redirectApp}
                              onChange={(e) => setRedirectApp(e.target.checked)}
                          />
                          <div className="w-10 h-6 bg-gray-700 rounded-full peer-checked:bg-neon-green transition-colors"></div>
                          <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-4"></div>
                      </div>
                      <div>
                          <span className="block text-white font-medium">Deep Link Redirect</span>
                          <span className="block text-xs text-gray-500">Open directly in mobile app if installed</span>
                      </div>
                  </label>
              </div>

              <button 
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-neon-blue to-neon-purple text-white font-bold py-4 rounded-xl shadow-lg shadow-neon-blue/20 hover:shadow-neon-blue/40 transition-all hover:scale-[1.01]"
              >
                  {loading ? 'Creating Link...' : 'Create Neon Link'}
              </button>
            </form>
          </div>

          {/* Live Preview Section */}
          <div className="lg:col-span-1">
              <div className="sticky top-6">
                   <h3 className="text-sm font-semibold text-gray-400 mb-4 uppercase tracking-wider">Live Preview</h3>
                   <div className="glass-panel p-6 rounded-2xl border border-white/10 relative overflow-hidden group hover:border-white/20 transition-all">
                        {/* Glow Effect based on selection */}
                        <div 
                          className="absolute -top-10 -right-10 w-32 h-32 rounded-full blur-[60px] opacity-20 transition-colors duration-500"
                          style={{ backgroundColor: selectedColor }}
                        ></div>

                        <div className="relative z-10 flex flex-col items-center text-center space-y-4">
                             {/* Icon Preview */}
                             <div 
                                className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-lg transition-all duration-300 border border-white/10 bg-white/5"
                                style={{ 
                                    color: selectedColor, 
                                    boxShadow: `0 0 20px ${selectedColor}20` 
                                }}
                             >
                                 {selectedIcon}
                             </div>

                             {/* Slug Preview */}
                             <div>
                                 <div className="font-mono text-xl font-bold text-white mb-1">
                                     <span className="opacity-50">{displayDomain}/</span>
                                     <span style={{ color: selectedColor }}>{displaySlug}</span>
                                 </div>
                                 <div className="text-xs text-gray-500 break-all max-w-[200px] mx-auto">
                                     {url || 'https://your-destination-url.com...'}
                                 </div>
                             </div>

                             {/* Badges Preview */}
                             <div className="flex flex-wrap justify-center gap-2">
                                  <span className="text-[10px] bg-neon-green/10 text-neon-green px-2 py-1 rounded border border-neon-green/20">Active</span>
                                  {redirectApp && <span className="text-[10px] bg-neon-purple/20 text-neon-purple px-2 py-1 rounded border border-neon-purple/30">Deep Link</span>}
                             </div>
                             
                             {/* Tags Preview */}
                             <div className="flex flex-wrap justify-center gap-1 pt-2">
                                 {tags.length > 0 ? tags.map(t => (
                                     <span key={t} className="text-[10px] text-gray-400 bg-white/5 px-1.5 py-0.5 rounded">#{t}</span>
                                 )) : <span className="text-[10px] text-gray-600 italic">#tags will appear here</span>}
                             </div>
                        </div>
                   </div>
                   
                   <div className="mt-6 text-xs text-gray-500 text-center">
                       This is how your link card will appear in the dashboard.
                   </div>
              </div>
          </div>
       </div>

       {/* Link Management Section */}
       <div className="mt-16 border-t border-white/10 pt-10">
           <div className="flex flex-col gap-4 mb-6">
               <h3 className="text-lg font-semibold text-white">Manage Links</h3>
               
               <div className="flex flex-col md:flex-row gap-3">
                    {/* Search Bar */}
                   <div className="relative flex-1">
                       <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                       </div>
                       <input 
                           type="text" 
                           placeholder="Search slug, URL or tag..."
                           className="bg-dark-card border border-white/10 text-sm rounded-lg pl-9 pr-4 py-2 w-full focus:outline-none focus:border-neon-blue text-white"
                           value={searchQuery}
                           onChange={(e) => setSearchQuery(e.target.value)}
                       />
                   </div>

                   {/* Filter Dropdowns */}
                   <select 
                        className="bg-dark-card border border-white/10 text-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-neon-purple"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value as any)}
                   >
                       <option value="all">All Status</option>
                       <option value="active">Active</option>
                       <option value="disabled">Disabled</option>
                       <option value="expiring_soon">Expiring Soon</option>
                       <option value="expired">Expired</option>
                   </select>

                   <select 
                        className="bg-dark-card border border-white/10 text-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-neon-purple"
                        value={tagFilter}
                        onChange={(e) => setTagFilter(e.target.value)}
                   >
                       <option value="all">All Tags</option>
                       {allAvailableTags.map(tag => (
                           <option key={tag} value={tag}>#{tag}</option>
                       ))}
                   </select>
               </div>
           </div>

           <div className="space-y-3">
               {filteredLinks.length === 0 ? (
                   <div className="glass-panel p-8 text-center rounded-xl border-dashed border border-white/10">
                       <p className="text-gray-500">
                           {recentLinks.length === 0 ? "No links created yet." : "No links found matching your filters."}
                       </p>
                   </div>
               ) : (
                   filteredLinks.map(link => {
                       const expStatus = getExpirationStatus(link.expiresAt);
                       const isLinkActive = link.active && expStatus !== 'expired';
                       const linkColor = link.style?.color || '#00f3ff';
                       const linkIcon = link.style?.icon;
                       const linkDomain = link.domain || 'neon.link';
                       const fullLink = `${linkDomain}/${link.slug}`;
                       const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=https://${fullLink}&color=${linkColor.replace('#', '')}`;

                       return (
                       <div key={link.id} className="relative">
                           <div className={`glass-panel p-4 rounded-lg flex flex-col md:flex-row items-start md:items-center justify-between group hover:border-white/20 transition-all ${!isLinkActive ? 'opacity-60 grayscale-[50%]' : ''}`}
                                style={{ borderColor: isLinkActive ? `${linkColor}33` : undefined }}
                           >
                                <div className="flex items-center gap-4 overflow-hidden w-full md:w-auto mb-4 md:mb-0">
                                    <div 
                                        className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors border border-white/5 bg-white/5`}
                                        style={{ color: isLinkActive ? linkColor : 'gray', boxShadow: isLinkActive ? `0 0 10px ${linkColor}20` : 'none' }}
                                    >
                                        {linkIcon ? <span>{linkIcon}</span> : (
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                                            </svg>
                                        )}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className={`font-mono text-sm md:text-base`} style={{ color: isLinkActive ? linkColor : '#9ca3af' }}>{fullLink}</span>
                                            
                                            {/* Copy Button */}
                                            <button 
                                                onClick={() => copyToClipboard(fullLink, link.id)}
                                                className="text-gray-500 hover:text-white transition-colors"
                                                title="Copy Link"
                                            >
                                                {copiedId === link.id ? (
                                                    <span className="text-neon-green text-[10px] font-bold">COPIED</span>
                                                ) : (
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                                    </svg>
                                                )}
                                            </button>

                                            {link.redirectApp && <span className="text-[10px] bg-neon-green/20 text-neon-green px-1.5 rounded">APP</span>}
                                            {expStatus === 'expired' && <span className="text-[10px] bg-red-500/20 text-red-500 px-1.5 rounded">EXPIRED</span>}
                                            {expStatus === 'soon' && (
                                                <span className="text-[10px] bg-yellow-500/20 text-yellow-500 px-1.5 rounded flex items-center gap-1">
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                                                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                                    </svg>
                                                    EXPIRING SOON
                                                </span>
                                            )}
                                            {!link.active && expStatus !== 'expired' && <span className="text-[10px] bg-gray-500/20 text-gray-400 px-1.5 rounded">DISABLED</span>}
                                        </div>
                                        <p className="text-xs text-gray-500 truncate max-w-xs">{link.originalUrl}</p>
                                        
                                        {/* Link List Tags */}
                                        {link.tags && link.tags.length > 0 && (
                                            <div className="flex gap-1 mt-1">
                                                {link.tags.map((tag, i) => (
                                                    <span key={i} className="text-[10px] text-gray-500">#{tag}</span>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                                
                                <div className="flex items-center justify-between w-full md:w-auto md:gap-6">
                                    <div className="text-right mr-4 md:mr-0">
                                        <div className={`font-bold ${isLinkActive ? 'text-white' : 'text-gray-400'}`}>{link.clicks} <span className="text-xs text-gray-500 font-normal">clicks</span></div>
                                        <div className="text-xs text-gray-500">{new Date(link.createdAt).toLocaleDateString()}</div>
                                    </div>

                                    <div className="flex items-center gap-2 border-l border-white/10 pl-4">
                                        {/* QR Code Button */}
                                        <button
                                            onClick={() => setActiveQrId(activeQrId === link.id ? null : link.id)}
                                            title="View QR Code"
                                            className={`p-2 rounded-lg transition-colors ${activeQrId === link.id ? 'bg-white/10 text-white' : 'hover:bg-white/5 text-gray-500 hover:text-white'}`}
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4h2v-4zm-6 0H6.414a1 1 0 00-.707.293L2.828 17.879A1 1 0 003.536 20H12v-6H8v6zm6-11V3h-2v2h-2V3H8v2H6V3H4v6h2V7h2v2h2V7h2v2h2V5h-2z" />
                                                <rect x="3" y="3" width="6" height="6" rx="1" strokeWidth="2" />
                                                <rect x="15" y="3" width="6" height="6" rx="1" strokeWidth="2" />
                                                <rect x="3" y="15" width="6" height="6" rx="1" strokeWidth="2" />
                                            </svg>
                                        </button>

                                        {/* Enable/Disable Toggle - Only if not expired */}
                                        <button 
                                            onClick={() => expStatus !== 'expired' && onToggleLink(link.id)}
                                            disabled={expStatus === 'expired'}
                                            title={expStatus === 'expired' ? "Link Expired" : link.active ? "Disable Link" : "Enable Link"}
                                            className={`p-2 rounded-lg transition-colors ${
                                                expStatus === 'expired' 
                                                    ? 'text-gray-700 cursor-not-allowed'
                                                    : link.active 
                                                        ? 'hover:bg-red-500/10 text-neon-green hover:text-red-400' 
                                                        : 'hover:bg-neon-green/10 text-gray-500 hover:text-neon-green'
                                            }`}
                                        >
                                            {link.active ? (
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                                </svg>
                                            ) : (
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                                </svg>
                                            )}
                                        </button>

                                        {/* Delete Button */}
                                        <button 
                                            onClick={() => onDeleteLink(link.id)}
                                            title="Delete Link"
                                            className="p-2 rounded-lg hover:bg-red-500/10 text-gray-500 hover:text-red-500 transition-colors"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                           </div>

                           {/* QR Code Expandable Panel */}
                           {activeQrId === link.id && (
                               <div className="mt-2 glass-panel p-4 rounded-lg border border-white/10 animate-fade-in bg-black/40 flex flex-col md:flex-row items-center gap-6 relative z-20">
                                   <div className="bg-white p-2 rounded-lg">
                                       <img src={qrCodeUrl} alt="QR Code" className="w-32 h-32" />
                                   </div>
                                   <div className="flex-1">
                                       <h4 className="text-white font-medium mb-1">Link QR Code</h4>
                                       <p className="text-xs text-gray-500 mb-4">Scan to visit <span className="text-neon-blue">{fullLink}</span></p>
                                       
                                       <div className="flex gap-3">
                                            <button 
                                                onClick={() => downloadQrCode(qrCodeUrl, `qr-${link.slug}.png`)}
                                                className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-xs hover:bg-white/10 transition-colors flex items-center gap-2"
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                                </svg>
                                                Download PNG
                                            </button>
                                            <button 
                                                onClick={() => copyToClipboard(fullLink, link.id)}
                                                className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-xs hover:bg-white/10 transition-colors"
                                            >
                                                Copy Link URL
                                            </button>
                                       </div>
                                   </div>
                               </div>
                           )}
                       </div>
                   )})
               )}
           </div>
       </div>
    </div>
  );
};
