import React, { useState } from 'react';
import { generateThumbnailAI } from '../services/geminiService';
import { User } from '../types';

interface AutomationsProps {
  user: User;
}

export const Automations: React.FC<AutomationsProps> = ({ user }) => {
  const [ytPrompt, setYtPrompt] = useState('');
  const [ytLoading, setYtLoading] = useState(false);
  const [ytResult, setYtResult] = useState<string | null>(null);

  const handleYtGenerate = async () => {
    if (!ytPrompt || user.tier === 'free') return;
    setYtLoading(true);
    const result = await generateThumbnailAI(ytPrompt);
    setYtResult(result);
    setYtLoading(false);
  };

  return (
    <div className="p-6 space-y-10 animate-fade-in max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Creator Automations</h2>
          <p className="text-gray-400">Scale your presence with AI-powered platform tools</p>
        </div>
        {user.tier === 'free' && (
          <div className="bg-neon-purple/20 border border-neon-purple/30 px-4 py-2 rounded-xl flex items-center gap-3">
             <span className="text-neon-purple text-sm font-bold">PRO FEATURE</span>
             <button className="bg-neon-purple text-white px-3 py-1 rounded-lg text-xs font-bold hover:bg-neon-pink transition-colors shadow-neon-purple">Upgrade Now</button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* YouTube Tool */}
        <div className={`glass-panel p-8 rounded-3xl border border-white/10 relative overflow-hidden group ${user.tier === 'free' ? 'opacity-50' : ''}`}>
           <div className="absolute -top-10 -right-10 w-40 h-40 bg-red-600/10 rounded-full blur-[80px]"></div>
           <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 rounded-2xl bg-red-600/20 flex items-center justify-center text-red-500 shadow-[0_0_20px_rgba(220,38,38,0.2)]">
                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"/></svg>
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">YouTube Thumbnail AI</h3>
                <p className="text-xs text-gray-500">Analyze video context & generate viral thumbnails</p>
              </div>
           </div>

           <div className="space-y-4">
              <label className="block text-sm font-medium text-gray-400">Video Script/Topic</label>
              <textarea 
                placeholder="I am launching a new tech gadget, show the gadget with neon lights..."
                className="w-full bg-dark-bg border border-white/10 rounded-2xl p-4 text-white focus:outline-none focus:border-red-500 min-h-[120px]"
                value={ytPrompt}
                onChange={(e) => setYtPrompt(e.target.value)}
              />
              <button 
                onClick={handleYtGenerate}
                disabled={user.tier === 'free' || ytLoading}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-red-600 to-orange-600 text-white font-bold transition-transform hover:scale-[1.01] disabled:opacity-50"
              >
                {ytLoading ? 'AI is Painting...' : 'Generate 4K Thumbnail'}
              </button>
           </div>

           {ytResult && (
             <div className="mt-8 animate-in slide-in-from-bottom duration-500">
                <img src={ytResult} className="w-full rounded-2xl border border-white/10 shadow-2xl" alt="AI Generated Thumbnail" />
                <button className="mt-4 w-full py-2 bg-white/5 border border-white/10 rounded-xl text-sm font-medium hover:bg-white/10 transition-colors">Download Assets</button>
             </div>
           )}
        </div>

        {/* Instagram Tool */}
        <div className={`glass-panel p-8 rounded-3xl border border-white/10 relative overflow-hidden group ${user.tier === 'free' ? 'opacity-50' : ''}`}>
           <div className="absolute -top-10 -right-10 w-40 h-40 bg-pink-600/10 rounded-full blur-[80px]"></div>
           <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 rounded-2xl bg-pink-600/20 flex items-center justify-center text-pink-500 shadow-[0_0_20px_rgba(219,39,119,0.2)]">
                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Comment-to-DM</h3>
                <p className="text-xs text-gray-500">Auto-convert comments into conversions</p>
              </div>
           </div>

           <div className="space-y-6">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                 <p className="text-xs text-gray-400 mb-2 uppercase font-bold tracking-widest">Setup Trigger</p>
                 <div className="flex items-center justify-between text-sm text-white">
                    <span>Keyword: <span className="text-pink-500 font-mono">"LINK"</span></span>
                    <button className="text-xs text-gray-500 underline">Change</button>
                 </div>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                 <p className="text-xs text-gray-400 mb-2 uppercase font-bold tracking-widest">Direct Message Content</p>
                 <p className="text-sm text-gray-300">"Hey! Thanks for your comment. Here is the link you requested: neon.link/xy7z9 🔥"</p>
              </div>
              <button disabled className="w-full py-4 rounded-2xl bg-gray-800 text-gray-500 font-bold flex items-center justify-center gap-2 cursor-not-allowed">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                Activate Instagram Automation
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};
