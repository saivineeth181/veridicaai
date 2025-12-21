import React, { useState, useMemo } from 'react';
import { generateSmartSlug, generateUrlInsights } from '../services/geminiService';
import { LinkData, User, LinkInsights } from '../types';

interface LinkCreatorProps {
  onAddLink: (link: LinkData) => void;
  recentLinks: LinkData[];
  onDeleteLink: (id: string) => void;
  onToggleLink: (id: string) => void;
  user: User;
  onUseAiCredit: () => void;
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
  const [selectedColor, setSelectedColor] = useState(NEON_COLORS[0].value);
  const [selectedIcon, setSelectedIcon] = useState(ICONS[0]);
  const [selectedDomain, setSelectedDomain] = useState(DOMAINS[0]);
  const [customDomain, setCustomDomain] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'disabled' | 'expired' | 'expiring_soon'>('all');
  const [tagFilter, setTagFilter] = useState('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeQrId, setActiveQrId] = useState<string | null>(null);

  const displayDomain = selectedDomain === 'custom' ? (customDomain || 'your.domain') : selectedDomain;
  const displaySlug = slug || 'xy7z9';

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
            style: { color: selectedColor, icon: selectedIcon },
            insights: insights || undefined
        };
        onAddLink(newLink);
        setLoading(false);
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

  const allAvailableTags = useMemo(() => {
    const unique = new Set<string>();
    recentLinks.forEach(link => link.tags?.forEach(tag => unique.add(tag)));
    return Array.from(unique);
  }, [recentLinks]);

  const filteredLinks = recentLinks.filter(link => {
    const status = getExpirationStatus(link.expiresAt);
    const matchesSearch = 
      link.slug.toLowerCase().includes(searchQuery.toLowerCase()) || 
      link.originalUrl.toLowerCase().includes(searchQuery.toLowerCase()) ||
      link.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    let matchesStatus = true;
    if (statusFilter === 'active') matchesStatus = link.active && status !== 'expired';
    if (statusFilter === 'disabled') matchesStatus = !link.active;
    if (statusFilter === 'expired') matchesStatus = status === 'expired';
    if (statusFilter === 'expiring_soon') matchesStatus = status === 'soon';
    let matchesTag = true;
    if (tagFilter !== 'all') matchesTag = link.tags?.includes(tagFilter) || false;
    return matchesSearch && matchesStatus && matchesTag;
  });

  return (
    <div className="p-4 md:p-6 max-w-6xl mx-auto pb-24 md:pb-20">
       <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center">
           <div>
              <h2 className="text-2xl font-bold text-white tracking-wide">Create New Link</h2>
              <p className="text-gray-400 text-sm">Shorten URLs and configure deep linking</p>
           </div>
           {isLimitReached && (
             <div className="mt-4 md:mt-0 px-4 py-2 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-2">
                <span className="text-red-400 text-xs font-bold uppercase">Limit Reached</span>
             </div>
           )}
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 order-2 lg:order-1 glass-panel p-6 md:p-8 rounded-2xl border border-white/10 relative overflow-hidden">
            {isLimitReached && (
               <div className="absolute inset-0 bg-black/90 backdrop-blur-sm z-50 flex flex-col items-center justify-center text-center p-6">
                   <h3 className="text-xl font-bold text-white mb-2">Plan Limit Reached</h3>
                   <p className="text-gray-400 text-sm mb-6">Upgrade to create more than 10 links.</p>
                   <button className="bg-neon-blue text-black px-6 py-2 rounded-full font-bold text-sm">View Plans</button>
               </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Destination URL</label>
                  <input 
                      type="url" 
                      required
                      placeholder="https://example.com/..."
                      className="w-full bg-dark-bg border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-neon-blue transition-colors text-sm"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                  />
                  <div className="flex flex-wrap gap-2 mt-2">
                       <button
                          type="button"
                          onClick={handleSmartGenerate}
                          disabled={!url || isAiLimitReached}
                          className="flex-1 text-[10px] uppercase font-bold tracking-widest px-3 py-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 disabled:opacity-30"
                      >
                          {analyzing ? 'AI Thinking...' : '✨ Smart Slug'}
                      </button>
                      <button
                          type="button"
                          onClick={handleDeepAnalysis}
                          disabled={!url || isAiLimitReached}
                          className="flex-1 text-[10px] uppercase font-bold tracking-widest px-3 py-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 disabled:opacity-30"
                      >
                          {analyzingDeep ? 'Thinking...' : '🛡️ Check Impact'}
                      </button>
                  </div>
              </div>
              
              {insights && (
                <div className="bg-white/5 rounded-xl p-4 border border-white/10 space-y-4 animate-in fade-in zoom-in duration-300">
                    <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-neon-blue uppercase">AI Analysis</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${insights.safetyStatus === 'Safe' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>{insights.safetyStatus}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-black/20 p-2 rounded-lg text-center">
                            <div className="text-xl font-bold text-white">{insights.viralScore}%</div>
                            <div className="text-[10px] text-gray-500 uppercase">Viral Score</div>
                        </div>
                        <div className="bg-black/20 p-2 rounded-lg text-center">
                            <div className="text-xl font-bold text-neon-pink">{insights.sentiment}</div>
                            <div className="text-[10px] text-gray-500 uppercase">Tone</div>
                        </div>
                    </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                       <label className="block text-sm font-medium text-gray-300 mb-2">Domain</label>
                       <select 
                         className="w-full bg-dark-bg border border-white/10 rounded-xl px-4 py-3 text-white text-sm"
                         value={selectedDomain}
                         onChange={(e) => setSelectedDomain(e.target.value)}
                       >
                          {DOMAINS.map(d => <option key={d} value={d}>{d}</option>)}
                       </select>
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Slug</label>
                      <input 
                          type="text" 
                          placeholder="vral-link"
                          className="w-full bg-dark-bg border border-white/10 rounded-xl px-4 py-3 text-white text-sm"
                          value={slug}
                          onChange={(e) => setSlug(e.target.value)}
                      />
                  </div>
              </div>

              <button 
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-neon-blue to-neon-purple text-white font-bold py-4 rounded-xl shadow-lg transition-all active:scale-95"
              >
                  {loading ? 'Creating...' : 'Create Neon Link'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-1 order-1 lg:order-2">
               <div className="glass-panel p-6 rounded-2xl border border-white/10 text-center">
                    <div 
                      className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center text-3xl mb-4 bg-white/5"
                      style={{ color: selectedColor, boxShadow: `0 0 20px ${selectedColor}20` }}
                    >
                        {selectedIcon}
                    </div>
                    <div className="font-mono text-lg font-bold text-white truncate px-2">
                        {displayDomain}/<span style={{ color: selectedColor }}>{displaySlug}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-2 truncate">{url || 'Paste destination URL above'}</p>
               </div>
          </div>
       </div>

       <div className="mt-12 space-y-6">
           <div className="flex flex-col gap-4">
               <h3 className="text-lg font-bold text-white">Manage Links</h3>
               <input 
                   type="text" 
                   placeholder="Search..."
                   className="bg-dark-card border border-white/10 text-sm rounded-xl px-4 py-3 w-full"
                   value={searchQuery}
                   onChange={(e) => setSearchQuery(e.target.value)}
               />
           </div>

           <div className="space-y-4">
               {filteredLinks.length === 0 ? (
                   <div className="p-8 text-center text-gray-500 border border-dashed border-white/10 rounded-xl">No links found.</div>
               ) : (
                   filteredLinks.map(link => (
                       <div key={link.id} className="glass-panel p-4 rounded-xl border border-white/10 flex flex-col md:flex-row gap-4 items-start md:items-center">
                            <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center text-xl shrink-0" style={{ color: link.style?.color }}>
                                {link.style?.icon || '🔗'}
                            </div>
                            <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="font-mono text-sm text-white font-bold truncate">{link.domain}/{link.slug}</span>
                                    <button onClick={() => copyToClipboard(`${link.domain}/${link.slug}`, link.id)} className="text-gray-500">
                                        {copiedId === link.id ? '✅' : '📋'}
                                    </button>
                                </div>
                                <p className="text-[10px] text-gray-500 truncate">{link.originalUrl}</p>
                            </div>
                            <div className="flex items-center justify-between w-full md:w-auto gap-4 border-t md:border-t-0 border-white/5 pt-3 md:pt-0">
                                <div className="text-left md:text-right">
                                    <div className="text-sm font-bold text-white">{link.clicks} clicks</div>
                                    <div className="text-[10px] text-gray-500">Active</div>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={() => onDeleteLink(link.id)} className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg">🗑️</button>
                                </div>
                            </div>
                       </div>
                   ))
               )}
           </div>
       </div>
    </div>
  );
};
