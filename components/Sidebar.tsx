import React from 'react';
import { User } from '../types';

interface SidebarProps {
  activeTab: 'dashboard' | 'create' | 'automations';
  setActiveTab: (tab: 'dashboard' | 'create' | 'automations') => void;
  onLogout: () => void;
  user: User;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, onLogout, user }) => {
  const linkPercentage = Math.min((user.usage.linksUsed / user.usage.linksLimit) * 100, 100);
  const aiPercentage = Math.min((user.usage.aiRequestsUsed / user.usage.aiRequestsLimit) * 100, 100);

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden md:flex flex-col w-64 h-screen fixed left-0 top-0 bg-dark-bg border-r border-white/10 z-30">
        <div className="p-8 flex items-center gap-3">
           <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-neon-blue to-neon-purple flex items-center justify-center shadow-neon-blue">
                <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
            </div>
            <span className="text-2xl font-bold text-white tracking-tighter">Neon<span className="text-neon-blue">Link</span></span>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-2">
           <button 
             onClick={() => setActiveTab('dashboard')}
             className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all group ${activeTab === 'dashboard' ? 'bg-white/10 text-neon-blue' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
           >
             <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
             Dashboard
           </button>

           <button 
             onClick={() => setActiveTab('create')}
             className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all group ${activeTab === 'create' ? 'bg-white/10 text-neon-pink' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
           >
             <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
             Create Link
           </button>

           <button 
             onClick={() => setActiveTab('automations')}
             className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all group ${activeTab === 'automations' ? 'bg-white/10 text-neon-purple' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
           >
             <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.673.337a4 4 0 01-2.574.344l-3.147-.63a2 2 0 01-1.583-1.428l-1.013-4.052a2 2 0 011.022-2.311l2.387-1.194a6 6 0 013.86-.517l.673.224a4 4 0 002.574-.224l3.147-1.049a2 2 0 012.311 1.022l1.013 3.039a2 2 0 01-1.022 2.311l-2.387 1.194a6 6 0 01-3.86.517l-.673-.224a4 4 0 00-2.574.224l-3.147 1.049a2 2 0 01-2.311-1.022l-1.013-3.039" /></svg>
             Automations
           </button>
        </nav>

        <div className="px-6 py-6 border-t border-white/10 space-y-6">
            <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
                <div className="flex justify-between items-center mb-4">
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-[2px]">{user.tier} Usage</span>
                </div>
                
                <div className="space-y-4">
                    <div>
                        <div className="flex justify-between text-[11px] mb-1.5">
                            <span className="text-gray-400">Active Links</span>
                            <span className="text-white font-mono">{user.usage.linksUsed}/{user.usage.linksLimit}</span>
                        </div>
                        <div className="w-full bg-gray-800/50 h-1 rounded-full overflow-hidden">
                            <div className="h-full bg-neon-blue transition-all" style={{ width: `${linkPercentage}%` }}></div>
                        </div>
                    </div>

                    <div>
                        <div className="flex justify-between text-[11px] mb-1.5">
                            <span className="text-gray-400">AI Credits</span>
                            <span className="text-white font-mono">{user.usage.aiRequestsUsed}/{user.usage.aiRequestsLimit}</span>
                        </div>
                        <div className="w-full bg-gray-800/50 h-1 rounded-full overflow-hidden">
                            <div className="h-full bg-neon-purple transition-all" style={{ width: `${aiPercentage}%` }}></div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-3">
               <img src={user.avatar} alt="User" className="w-10 h-10 rounded-xl border border-white/10" />
               <div className="min-w-0">
                  <p className="text-sm font-bold text-white truncate">{user.name}</p>
                  <button onClick={onLogout} className="text-[10px] text-red-500 hover:text-red-400 transition-colors uppercase font-bold tracking-wider">Logout</button>
               </div>
            </div>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 px-4 pb-4">
        <div className="glass-panel p-2 rounded-2xl border border-white/10 flex justify-around items-center shadow-2xl backdrop-blur-xl">
           <button 
             onClick={() => setActiveTab('dashboard')}
             className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${activeTab === 'dashboard' ? 'text-neon-blue bg-white/5' : 'text-gray-500'}`}
           >
             <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
             <span className="text-[10px] font-bold uppercase tracking-widest">Stats</span>
           </button>

           <button 
             onClick={() => setActiveTab('create')}
             className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${activeTab === 'create' ? 'text-neon-pink bg-white/5' : 'text-gray-500'}`}
           >
             <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
             <span className="text-[10px] font-bold uppercase tracking-widest">Create</span>
           </button>

           <button 
             onClick={() => setActiveTab('automations')}
             className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${activeTab === 'automations' ? 'text-neon-purple bg-white/5' : 'text-gray-500'}`}
           >
             <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
             <span className="text-[10px] font-bold uppercase tracking-widest">AI Tools</span>
           </button>

           <button 
             onClick={onLogout}
             className="flex flex-col items-center gap-1 p-2 rounded-xl text-gray-500"
           >
             <img src={user.avatar} alt="User" className="w-6 h-6 rounded-full border border-white/20" />
             <span className="text-[10px] font-bold uppercase tracking-widest">Exit</span>
           </button>
        </div>
      </div>
    </>
  );
};
