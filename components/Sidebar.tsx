
import React from 'react';
import { User } from '../types';

interface SidebarProps {
  activeTab: 'dashboard' | 'create';
  setActiveTab: (tab: 'dashboard' | 'create') => void;
  onLogout: () => void;
  user: User;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, onLogout, user }) => {
  const linkPercentage = Math.min((user.usage.linksUsed / user.usage.linksLimit) * 100, 100);
  const clickPercentage = Math.min((user.usage.clicksUsed / user.usage.clicksLimit) * 100, 100);
  const aiPercentage = Math.min((user.usage.aiRequestsUsed / user.usage.aiRequestsLimit) * 100, 100);

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden md:flex flex-col w-64 h-screen fixed left-0 top-0 bg-[#050505] border-r border-white/10 z-20">
        <div className="p-6 flex items-center gap-3">
           <div className="w-8 h-8 rounded bg-gradient-to-br from-neon-blue to-neon-purple flex items-center justify-center shadow-neon-blue">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                </svg>
            </div>
            <span className="text-xl font-bold text-white tracking-tight">Neon<span className="text-neon-blue">Link</span></span>
        </div>

        <div className="flex-1 px-4 py-4 space-y-2">
           <button 
             onClick={() => setActiveTab('dashboard')}
             className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${activeTab === 'dashboard' ? 'bg-white/10 text-neon-blue' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
           >
             <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${activeTab === 'dashboard' ? 'text-neon-blue' : 'text-gray-500 group-hover:text-white'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
             </svg>
             Dashboard
           </button>

           <button 
             onClick={() => setActiveTab('create')}
             className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${activeTab === 'create' ? 'bg-white/10 text-neon-pink' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
           >
             <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${activeTab === 'create' ? 'text-neon-pink' : 'text-gray-500 group-hover:text-white'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
             </svg>
             Create Link
           </button>
        </div>

        {/* Plan Usage Widget */}
        <div className="px-6 py-4">
            <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                <div className="flex justify-between items-center mb-3">
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{user.tier} Plan</span>
                    {user.tier === 'free' && (
                        <button className="text-[10px] bg-neon-purple text-white px-2 py-0.5 rounded shadow-neon-purple hover:bg-neon-pink transition-colors">
                            UPGRADE
                        </button>
                    )}
                </div>
                
                {/* Links Usage */}
                <div className="mb-3">
                    <div className="flex justify-between text-xs mb-1">
                        <span className="text-gray-500">Links Created</span>
                        <span className={`${linkPercentage >= 100 ? 'text-red-500' : 'text-white'}`}>{user.usage.linksUsed}/{user.usage.linksLimit}</span>
                    </div>
                    <div className="w-full bg-gray-800 rounded-full h-1.5 overflow-hidden">
                        <div 
                            className={`h-full rounded-full transition-all duration-500 ${linkPercentage >= 100 ? 'bg-red-500' : 'bg-neon-blue'}`} 
                            style={{ width: `${linkPercentage}%` }}
                        ></div>
                    </div>
                </div>

                {/* Clicks Usage */}
                <div className="mb-3">
                    <div className="flex justify-between text-xs mb-1">
                        <span className="text-gray-500">Monthly Clicks</span>
                        <span className={`${clickPercentage >= 100 ? 'text-red-500' : 'text-white'}`}>
                            {user.usage.clicksUsed >= 1000 ? '1k+' : user.usage.clicksUsed}/{user.usage.clicksLimit}
                        </span>
                    </div>
                    <div className="w-full bg-gray-800 rounded-full h-1.5 overflow-hidden">
                         <div 
                            className={`h-full rounded-full transition-all duration-500 ${clickPercentage >= 100 ? 'bg-red-500' : 'bg-neon-green'}`} 
                            style={{ width: `${clickPercentage}%` }}
                        ></div>
                    </div>
                </div>

                {/* AI Credits Usage */}
                <div>
                    <div className="flex justify-between text-xs mb-1">
                        <span className="text-gray-500">AI Credits</span>
                        <span className={`${aiPercentage >= 100 ? 'text-red-500' : 'text-white'}`}>
                           {user.usage.aiRequestsUsed}/{user.usage.aiRequestsLimit}
                        </span>
                    </div>
                    <div className="w-full bg-gray-800 rounded-full h-1.5 overflow-hidden">
                         <div 
                            className={`h-full rounded-full transition-all duration-500 ${aiPercentage >= 100 ? 'bg-red-500' : 'bg-neon-purple'}`} 
                            style={{ width: `${aiPercentage}%` }}
                        ></div>
                    </div>
                </div>
            </div>
        </div>

        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 px-2 mb-4">
             <img src={user.avatar} alt="User" className="w-8 h-8 rounded-full border border-white/20" />
             <div className="overflow-hidden">
                <p className="text-sm font-medium text-white truncate">{user.name}</p>
                <p className="text-xs text-gray-500 truncate">{user.email}</p>
             </div>
          </div>
          <button onClick={onLogout} className="w-full text-left px-2 py-2 text-xs text-red-400 hover:text-red-300 transition-colors flex items-center gap-2">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
             </svg>
             Sign Out
          </button>
        </div>
      </div>

      {/* Mobile Bottom Nav */}
      <div className="md:hidden fixed bottom-0 left-0 w-full bg-[#050505]/90 backdrop-blur-lg border-t border-white/10 z-50 flex justify-around p-4">
         <button 
           onClick={() => setActiveTab('dashboard')}
           className={`flex flex-col items-center gap-1 ${activeTab === 'dashboard' ? 'text-neon-blue' : 'text-gray-500'}`}
         >
           <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
           </svg>
           <span className="text-[10px]">Stats</span>
         </button>
         <button 
           onClick={() => setActiveTab('create')}
           className={`flex flex-col items-center gap-1 -mt-8`}
         >
            <div className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg ${activeTab === 'create' ? 'bg-gradient-to-tr from-neon-pink to-neon-purple shadow-neon-pink/40' : 'bg-gray-800 border border-white/20'}`}>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
            </div>
         </button>
         <button 
           onClick={onLogout}
           className="flex flex-col items-center gap-1 text-gray-500"
         >
           <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
           </svg>
           <span className="text-[10px]">Profile</span>
         </button>
      </div>
    </>
  );
};
