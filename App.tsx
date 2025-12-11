
import React, { useState } from 'react';
import { Login } from './components/Login';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { LinkCreator } from './components/LinkCreator';
import { LandingPage } from './components/LandingPage';
import { User, LinkData } from './types';

// Mock initial links
const INITIAL_LINKS: LinkData[] = [
  { 
    id: '1', 
    originalUrl: 'https://example.com/summer-sale', 
    slug: 'sum24',
    domain: 'neon.link', 
    clicks: 1240, 
    redirectApp: true, 
    createdAt: '2023-10-24T10:00:00Z', 
    active: true,
    tags: ['marketing', 'sale', 'summer'],
    expiresAt: '2025-12-31',
    style: { color: '#00f3ff', icon: '🔥' }
  },
  { 
    id: '2', 
    originalUrl: 'https://mysite.com/blog/react-hooks', 
    slug: 'h0oks',
    domain: 'dev.io', 
    clicks: 85, 
    redirectApp: false, 
    createdAt: '2023-10-25T14:30:00Z', 
    active: true,
    tags: ['dev', 'blog'],
    style: { color: '#bc13fe', icon: '⚡' }
  },
  { 
    id: '3', 
    originalUrl: 'https://store.com/products/neon-lamp', 
    slug: 'neon1',
    domain: 'neon.link', 
    clicks: 432, 
    redirectApp: true, 
    createdAt: '2023-10-26T09:15:00Z', 
    active: false,
    tags: ['product'],
    style: { color: '#8a2be2', icon: '💡' }
  },
  {
    id: '4',
    originalUrl: 'https://limited.time/offer',
    slug: 'exp01',
    domain: 'neon.link',
    clicks: 12,
    redirectApp: false, 
    createdAt: '2023-01-01T00:00:00Z',
    active: true,
    tags: ['expired', 'test'],
    expiresAt: '2023-02-01' // Expired date
  },
  {
    id: '5',
    originalUrl: 'https://flash.sale/now',
    slug: 'soon1',
    domain: 'shop.xyz',
    clicks: 850,
    redirectApp: true,
    createdAt: new Date().toISOString(),
    active: true,
    tags: ['urgent'],
    expiresAt: new Date(Date.now() + 86400000 * 2).toISOString(), // Expires in 2 days
    style: { color: '#ffaa00', icon: '⏳' }
  }
];

type ViewState = 'landing' | 'login' | 'app';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('landing');
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'create'>('dashboard');
  const [links, setLinks] = useState<LinkData[]>(INITIAL_LINKS);

  const handleLogin = (userData: User) => {
    setUser(userData);
    setView('app');
  };

  const handleLogout = () => {
    setUser(null);
    setView('landing'); // Return to landing on logout
  };

  const handleAddLink = (newLink: LinkData) => {
    setLinks(prev => [newLink, ...prev]);
    // Simulate updating usage locally for the demo
    if (user) {
        setUser({
            ...user,
            usage: {
                ...user.usage,
                linksUsed: user.usage.linksUsed + 1
            }
        });
    }
  };

  const handleUseAiCredit = () => {
      if (user) {
          setUser({
              ...user,
              usage: {
                  ...user.usage,
                  aiRequestsUsed: user.usage.aiRequestsUsed + 1
              }
          })
      }
  }

  const handleDeleteLink = (id: string) => {
    setLinks(prev => prev.filter(link => link.id !== id));
    // Simulate updating usage
    if (user) {
        setUser({
            ...user,
            usage: {
                ...user.usage,
                linksUsed: Math.max(0, user.usage.linksUsed - 1)
            }
        });
    }
  };

  const handleToggleLink = (id: string) => {
    setLinks(prev => prev.map(link => 
      link.id === id ? { ...link, active: !link.active } : link
    ));
  };

  // Render logic
  if (view === 'landing') {
    return <LandingPage onGetStarted={() => setView('login')} />;
  }

  if (view === 'login') {
    return <Login onLogin={handleLogin} onBack={() => setView('landing')} />;
  }

  // App View
  if (!user) return null; // Should not happen based on logic above

  return (
    <div className="bg-[#050505] min-h-screen text-white font-sans selection:bg-neon-pink selection:text-white">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onLogout={handleLogout} 
        user={user} 
      />
      
      <main className="md:ml-64 min-h-screen relative">
        {/* Top glow decoration */}
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-neon-blue/5 rounded-full blur-[100px] pointer-events-none"></div>

        <div className="relative z-10 pt-4 md:pt-0">
            {activeTab === 'dashboard' ? (
                <Dashboard links={links} />
            ) : (
                <LinkCreator 
                  onAddLink={handleAddLink} 
                  recentLinks={links} 
                  onDeleteLink={handleDeleteLink}
                  onToggleLink={handleToggleLink}
                  user={user}
                  onUseAiCredit={handleUseAiCredit}
                />
            )}
        </div>
      </main>
    </div>
  );
};

export default App;
