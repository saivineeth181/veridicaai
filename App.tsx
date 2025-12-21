import React, { useState, useEffect } from 'react';
import { Login } from './components/Login';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { LinkCreator } from './components/LinkCreator';
import { LandingPage } from './components/LandingPage';
import { Automations } from './components/Automations';
import { api } from './services/apiService';
import { User, LinkData } from './types';

type ViewState = 'landing' | 'login' | 'app';
type TabState = 'dashboard' | 'create' | 'automations';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('landing');
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<TabState>('dashboard');
  const [links, setLinks] = useState<LinkData[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Load initial data when authenticated
  useEffect(() => {
    if (view === 'app' && user) {
      const loadData = async () => {
        setIsLoading(true);
        const fetchedLinks = await api.getLinks();
        setLinks(fetchedLinks);
        setIsLoading(false);
      };
      loadData();
    }
  }, [view, user]);

  const handleLogin = async (userData: User) => {
    // In a real app, userData would be validated against the backend
    setUser(userData);
    setView('app');
  };

  const handleLogout = () => {
    setUser(null);
    setView('landing');
    setLinks([]);
  };

  const handleAddLink = async (newLink: LinkData) => {
    if (user && user.usage.linksUsed < user.usage.linksLimit) {
      const savedLink = await api.createLink(newLink);
      setLinks(prev => [savedLink, ...prev]);
      setUser({
        ...user,
        usage: { ...user.usage, linksUsed: user.usage.linksUsed + 1 }
      });
    }
  };

  const handleDeleteLink = async (id: string) => {
    const success = await api.deleteLink(id);
    if (success) {
      setLinks(l => l.filter(x => x.id !== id));
      if (user) {
        setUser({
          ...user,
          usage: { ...user.usage, linksUsed: Math.max(0, user.usage.linksUsed - 1) }
        });
      }
    }
  };

  const handleToggleLink = async (id: string) => {
    const link = links.find(l => l.id === id);
    if (link) {
      const updated = await api.updateLink(id, { active: !link.active });
      setLinks(l => l.map(x => x.id === id ? updated : x));
    }
  };

  const handleUseAiCredit = () => {
    if (user && user.usage.aiRequestsUsed < user.usage.aiRequestsLimit) {
      setUser({
        ...user,
        usage: { ...user.usage, aiRequestsUsed: user.usage.aiRequestsUsed + 1 }
      });
    }
  };

  if (view === 'landing') return <LandingPage onGetStarted={() => setView('login')} />;
  if (view === 'login') return <Login onLogin={handleLogin} onBack={() => setView('landing')} />;
  if (!user) return null;

  return (
    <div className="bg-[#050505] min-h-screen text-white font-sans">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onLogout={handleLogout} 
        user={user} 
      />
      
      <main className="md:ml-64 min-h-screen relative">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-neon-blue/5 rounded-full blur-[100px] pointer-events-none"></div>

        <div className="relative z-10 pt-4 md:pt-0">
            {activeTab === 'dashboard' && <Dashboard links={links} />}
            {activeTab === 'create' && (
                <LinkCreator 
                  onAddLink={handleAddLink} 
                  recentLinks={links} 
                  onDeleteLink={handleDeleteLink}
                  onToggleLink={handleToggleLink}
                  user={user}
                  onUseAiCredit={handleUseAiCredit}
                />
            )}
            {activeTab === 'automations' && <Automations user={user} />}
        </div>

        {isLoading && (
          <div className="fixed bottom-6 right-6 bg-dark-card border border-white/10 px-4 py-2 rounded-xl flex items-center gap-3 animate-pulse shadow-2xl z-50">
            <div className="w-3 h-3 bg-neon-blue rounded-full"></div>
            <span className="text-xs text-gray-400 font-mono tracking-tighter uppercase">Syncing with Backend...</span>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
