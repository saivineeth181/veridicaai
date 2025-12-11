
import React, { useState, useEffect, useRef } from 'react';

interface LandingPageProps {
  onGetStarted: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted }) => {
  const [scrolled, setScrolled] = useState(false);
  
  // Magic Demo State
  const [demoUrl, setDemoUrl] = useState('');
  const [demoStep, setDemoStep] = useState<'idle' | 'scanning' | 'analyzing' | 'done'>('idle');
  const [demoResult, setDemoResult] = useState<{ slug: string; score: number; tags: string[] } | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleMagicDemo = () => {
    if (!demoUrl) return;
    setDemoStep('scanning');
    
    // Simulate AI Process
    setTimeout(() => setDemoStep('analyzing'), 800);
    setTimeout(() => {
        setDemoStep('done');
        setDemoResult({
            slug: 'vral7',
            score: 94,
            tags: ['tech', 'launch', 'new']
        });
    }, 2000);
  };

  const activityItems = [
    "🔥 240 clicks on neon.link/xy92z from New York",
    "⚡ New smart link generated for techcrunch.com",
    "🛡️ Malicious phishing attempt blocked on link/crypt0",
    "🚀 Viral Score 98/100 predicted for producthunt.com/launch",
    "📱 150 App Redirects successful in London",
    "🤖 AI generated auto-tweet for blog post"
  ];

  return (
    <div className="min-h-screen bg-[#050505] text-white overflow-x-hidden selection:bg-neon-pink selection:text-white font-sans">
       <style>{`
        @keyframes scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-scroll {
          display: flex;
          animation: scroll 20s linear infinite;
        }
      `}</style>
      
      {/* Navbar */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'bg-[#050505]/90 backdrop-blur-md border-b border-white/10 py-4' : 'bg-transparent py-6'}`}>
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-neon-blue to-neon-purple flex items-center justify-center shadow-neon-blue">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                </svg>
            </div>
            <span className="text-2xl font-bold tracking-tight">Neon<span className="text-neon-blue">Link</span></span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-300">
             <a href="#features" className="hover:text-white transition-colors">AI Features</a>
             <a href="#roadmap" className="hover:text-white transition-colors">Future</a>
             <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
          </div>
          <button 
            onClick={onGetStarted}
            className="px-6 py-2.5 rounded-full bg-white/10 border border-white/20 hover:bg-white/20 hover:border-neon-blue/50 hover:text-neon-blue transition-all duration-300 backdrop-blur-sm font-medium"
          >
            Login
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-16 md:pt-48 md:pb-24 px-6 z-10">
         {/* Background Glows */}
         <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-neon-blue/10 rounded-full blur-[120px] pointer-events-none"></div>
         <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-neon-purple/10 rounded-full blur-[100px] pointer-events-none"></div>

         <div className="max-w-7xl mx-auto text-center relative z-10">
            <div className="inline-block mb-4 px-4 py-1.5 rounded-full border border-neon-pink/30 bg-neon-pink/10 text-neon-pink text-xs font-bold tracking-wider uppercase animate-fade-in">
                Next-Gen Creator Tools
            </div>
            <h1 className="text-5xl md:text-7xl font-bold leading-tight mb-6 bg-clip-text text-transparent bg-gradient-to-b from-white to-gray-400">
               Shorten Links.<br />
               <span className="text-neon-blue drop-shadow-[0_0_15px_rgba(0,243,255,0.5)]">Automate Growth.</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-10">
               The futuristic dashboard for creators. Generate smart slugs, track advanced analytics, and soon—automate your entire social workflow.
            </p>
         </div>
      </section>

      {/* Interactive Magic Demo */}
      <section className="relative z-20 max-w-3xl mx-auto px-6 mb-24 -mt-4">
         <div className="glass-panel p-3 rounded-2xl border border-white/20 shadow-[0_0_50px_rgba(0,243,255,0.1)] backdrop-blur-xl">
             <div className="bg-[#0a0a0c] rounded-xl p-2 flex flex-col md:flex-row gap-2 relative overflow-hidden">
                 <div className="flex-1 relative">
                     <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                         <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
                     </div>
                     <input 
                        type="text" 
                        value={demoUrl}
                        onChange={(e) => setDemoUrl(e.target.value)}
                        placeholder="Paste a link to analyze..." 
                        className="w-full h-14 bg-transparent pl-12 pr-4 text-white placeholder-gray-600 focus:outline-none font-mono text-sm"
                     />
                 </div>
                 <button 
                    onClick={handleMagicDemo}
                    disabled={demoStep !== 'idle' && demoStep !== 'done'}
                    className="h-14 px-8 rounded-lg bg-gradient-to-r from-neon-blue to-neon-purple text-white font-bold hover:shadow-[0_0_20px_rgba(188,19,254,0.4)] transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                 >
                    {demoStep === 'idle' || demoStep === 'done' ? 'Magic Shorten' : 'Processing...'}
                 </button>

                 {/* Processing Overlay */}
                 {demoStep !== 'idle' && demoStep !== 'done' && (
                     <div className="absolute inset-0 bg-[#0a0a0c] z-10 flex items-center justify-center gap-3">
                         <div className="w-5 h-5 border-2 border-neon-blue border-t-transparent rounded-full animate-spin"></div>
                         <span className="font-mono text-neon-blue text-sm animate-pulse">
                             {demoStep === 'scanning' ? '> Scanning Safety...' : '> Analyzing Context...'}
                         </span>
                     </div>
                 )}
             </div>

             {/* Result Card */}
             {demoStep === 'done' && demoResult && (
                 <div className="mt-4 p-6 bg-white/5 rounded-xl border border-white/10 animate-fade-in flex flex-col md:flex-row justify-between items-center gap-6">
                     <div className="text-left">
                         <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Generated Smart Link</div>
                         <div className="text-2xl font-bold text-white font-mono flex items-center gap-2">
                             neon.link/<span className="text-neon-pink">{demoResult.slug}</span>
                         </div>
                         <div className="flex gap-2 mt-3">
                             {demoResult.tags.map(tag => (
                                 <span key={tag} className="text-xs bg-gray-800 text-gray-400 px-2 py-1 rounded">#{tag}</span>
                             ))}
                         </div>
                     </div>
                     
                     <div className="flex gap-6">
                         <div className="text-center">
                             <div className="text-xs text-gray-500 mb-1">Viral Score</div>
                             <div className="text-xl font-bold text-neon-green">{demoResult.score}/100</div>
                         </div>
                         <div className="text-center">
                             <div className="text-xs text-gray-500 mb-1">Safety</div>
                             <div className="text-xl font-bold text-neon-blue">Safe</div>
                         </div>
                     </div>

                     <button onClick={onGetStarted} className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm text-white transition-colors">
                         Claim Link
                     </button>
                 </div>
             )}
         </div>
         <p className="text-center text-gray-500 text-sm mt-4">Try it! Paste any URL to see the AI analysis in action.</p>
      </section>

      {/* Social Proof Ticker */}
      <div className="w-full bg-[#0a0a0c] border-y border-white/5 py-3 overflow-hidden relative">
          <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-[#0a0a0c] to-transparent z-10"></div>
          <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-[#0a0a0c] to-transparent z-10"></div>
          
          <div className="whitespace-nowrap animate-scroll w-max">
              {[...activityItems, ...activityItems].map((item, i) => (
                  <span key={i} className="inline-block mx-8 text-sm text-gray-400 font-mono">
                      {item}
                  </span>
              ))}
          </div>
      </div>

      {/* Future Roadmap Section */}
      <section id="roadmap" className="py-24 px-6 max-w-7xl mx-auto border-b border-white/5 bg-gradient-to-b from-[#050505] to-[#0a0a0c]">
         <div className="text-center mb-16">
            <span className="text-xs font-bold text-neon-purple tracking-widest uppercase mb-2 block">Coming Soon</span>
            <h2 className="text-3xl md:text-5xl font-bold mb-4">Future of Automation</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">We are building the ultimate creator stack. Here is what's next on our AI roadmap.</p>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Future Item 1 */}
            <div className="glass-panel p-8 rounded-2xl border border-white/10 relative overflow-hidden group">
               <div className="absolute inset-0 bg-gradient-to-br from-red-600/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
               <div className="flex items-start gap-4 relative z-10">
                  <div className="w-12 h-12 rounded-xl bg-red-600/20 flex items-center justify-center text-red-500 shrink-0">
                     <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"/></svg>
                  </div>
                  <div>
                     <h3 className="text-xl font-bold text-white mb-2">YouTube Thumbnail AI</h3>
                     <p className="text-gray-400 text-sm mb-4">Our AI will watch your video content and automatically generate high-CTR thumbnail variations tailored to your niche.</p>
                     <div className="text-xs bg-white/5 inline-block px-3 py-1 rounded-full text-gray-300">In Development</div>
                  </div>
               </div>
            </div>

            {/* Future Item 2 */}
            <div className="glass-panel p-8 rounded-2xl border border-white/10 relative overflow-hidden group">
               <div className="absolute inset-0 bg-gradient-to-br from-pink-600/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
               <div className="flex items-start gap-4 relative z-10">
                  <div className="w-12 h-12 rounded-xl bg-pink-600/20 flex items-center justify-center text-pink-500 shrink-0">
                     <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                  </div>
                  <div>
                     <h3 className="text-xl font-bold text-white mb-2">Comment-to-DM Automation</h3>
                     <p className="text-gray-400 text-sm mb-4">Automatically send DMs with your links when users comment specific keywords on your posts.</p>
                     <div className="text-xs bg-white/5 inline-block px-3 py-1 rounded-full text-gray-300">Coming Q4</div>
                  </div>
               </div>
            </div>
         </div>
      </section>

      {/* Expanded AI Ecosystem */}
      <section id="ecosystem" className="py-24 px-6 max-w-7xl mx-auto">
          <div className="text-center mb-16">
              <h2 className="text-3xl md:text-5xl font-bold mb-4">Beyond Simple Shortening</h2>
              <p className="text-gray-400 max-w-2xl mx-auto">Our AI suite doesn't just make links smaller. It makes them smarter, safer, and more effective.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Feature 1 */}
              <div className="glass-panel p-6 rounded-2xl border border-white/10 hover:border-neon-blue/50 transition-all group hover:-translate-y-1 duration-300">
                  <div className="w-12 h-12 rounded-xl bg-neon-blue/10 flex items-center justify-center text-neon-blue mb-4 group-hover:scale-110 transition-transform">
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">Predictive Viral Score</h3>
                  <p className="text-sm text-gray-400">Before you post, our AI analyzes your headline and destination to predict potential engagement.</p>
              </div>

              {/* Feature 2 */}
              <div className="glass-panel p-6 rounded-2xl border border-white/10 hover:border-neon-pink/50 transition-all group hover:-translate-y-1 duration-300">
                  <div className="w-12 h-12 rounded-xl bg-neon-pink/10 flex items-center justify-center text-neon-pink mb-4 group-hover:scale-110 transition-transform">
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">Auto-Social Posts</h3>
                  <p className="text-sm text-gray-400">Generates ready-to-post tweets and LinkedIn captions optimized for your link's content.</p>
              </div>

              {/* Feature 3 */}
              <div className="glass-panel p-6 rounded-2xl border border-white/10 hover:border-neon-green/50 transition-all group hover:-translate-y-1 duration-300">
                  <div className="w-12 h-12 rounded-xl bg-neon-green/10 flex items-center justify-center text-neon-green mb-4 group-hover:scale-110 transition-transform">
                       <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">Phishing Guard</h3>
                  <p className="text-sm text-gray-400">Real-time destination scanning protects your brand reputation by blocking malicious redirects.</p>
              </div>

               {/* Feature 4 */}
               <div className="glass-panel p-6 rounded-2xl border border-white/10 hover:border-neon-purple/50 transition-all group hover:-translate-y-1 duration-300">
                  <div className="w-12 h-12 rounded-xl bg-neon-purple/10 flex items-center justify-center text-neon-purple mb-4 group-hover:scale-110 transition-transform">
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" /></svg>
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">Sentiment Styling</h3>
                  <p className="text-sm text-gray-400">AI detects the "mood" of your content (Urgent, Celebration, News) and auto-styles your link card.</p>
              </div>
          </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 px-6 border-t border-white/5">
          <div className="max-w-7xl mx-auto">
             <div className="text-center mb-16">
                <h2 className="text-3xl md:text-5xl font-bold mb-4">Transparent Pricing</h2>
                <p className="text-gray-400">Start for free, scale when you go viral.</p>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                
                {/* Free Plan */}
                <div className="glass-panel rounded-2xl p-8 border border-white/10 relative hover:border-white/20 transition-all">
                   <div className="mb-8">
                      <h3 className="text-xl font-bold text-gray-300">Starter</h3>
                      <div className="mt-4 flex items-baseline">
                         <span className="text-4xl font-bold text-white">$0</span>
                         <span className="ml-2 text-gray-500">/forever</span>
                      </div>
                      <p className="mt-4 text-sm text-gray-400">Perfect for hobbyists and testing the waters.</p>
                   </div>
                   <ul className="space-y-4 mb-8">
                      <li className="flex items-center gap-3 text-sm">
                         <svg className="h-5 w-5 text-neon-blue" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                         <span className="text-white">Up to <strong>10 Active Links</strong></span>
                      </li>
                      <li className="flex items-center gap-3 text-sm">
                         <svg className="h-5 w-5 text-neon-blue" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                         <span className="text-white">Up to <strong>1,000 Clicks</strong> /mo</span>
                      </li>
                      <li className="flex items-center gap-3 text-sm">
                         <svg className="h-5 w-5 text-neon-blue" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                         <span className="text-white"><strong>10 AI Analyses</strong> /mo</span>
                      </li>
                      <li className="flex items-center gap-3 text-sm opacity-50">
                         <svg className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                         <span className="text-gray-500">YouTube/IG Automation</span>
                      </li>
                   </ul>
                   <button 
                     onClick={onGetStarted}
                     className="w-full py-3 rounded-xl bg-white/5 border border-white/10 text-white font-semibold hover:bg-white/10 transition-colors"
                   >
                      Get Started
                   </button>
                </div>

                {/* Pro Plan */}
                <div className="glass-panel rounded-2xl p-8 border border-neon-purple/50 relative overflow-hidden group">
                   <div className="absolute top-0 right-0 px-4 py-1 bg-neon-purple text-white text-xs font-bold rounded-bl-xl">POPULAR</div>
                   <div className="absolute inset-0 bg-neon-purple/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
                   
                   <div className="mb-8 relative z-10">
                      <h3 className="text-xl font-bold text-white flex items-center gap-2">
                         Hologram Pro 
                         <span className="text-neon-purple">✨</span>
                      </h3>
                      <div className="mt-4 flex items-baseline">
                         <span className="text-4xl font-bold text-white">$12</span>
                         <span className="ml-2 text-gray-500">/month</span>
                      </div>
                      <p className="mt-4 text-sm text-gray-400">For serious creators and businesses.</p>
                   </div>
                   <ul className="space-y-4 mb-8 relative z-10">
                      <li className="flex items-center gap-3 text-sm">
                         <div className="bg-neon-green/20 rounded-full p-1"><svg className="h-3 w-3 text-neon-green" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg></div>
                         <span className="text-white"><strong>Unlimited</strong> Links & Clicks</span>
                      </li>
                      <li className="flex items-center gap-3 text-sm">
                         <div className="bg-neon-green/20 rounded-full p-1"><svg className="h-3 w-3 text-neon-green" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg></div>
                         <span className="text-white"><strong>Unlimited</strong> AI Credits</span>
                      </li>
                      <li className="flex items-center gap-3 text-sm">
                         <div className="bg-neon-green/20 rounded-full p-1"><svg className="h-3 w-3 text-neon-green" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg></div>
                         <span className="text-gray-300">Early Access: YouTube/IG Tools</span>
                      </li>
                       <li className="flex items-center gap-3 text-sm">
                         <div className="bg-neon-green/20 rounded-full p-1"><svg className="h-3 w-3 text-neon-green" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg></div>
                         <span className="text-gray-300">Custom Domains & Branding</span>
                      </li>
                   </ul>
                   <button 
                     onClick={onGetStarted}
                     className="w-full py-3 rounded-xl bg-gradient-to-r from-neon-purple to-neon-pink text-white font-bold shadow-lg shadow-neon-purple/20 hover:shadow-neon-purple/40 hover:scale-[1.02] transition-all relative z-10"
                   >
                      Upgrade to Pro
                   </button>
                </div>

             </div>
          </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-12 bg-black">
         <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="text-gray-500 text-sm">
               © 2024 NeonLink Analytics. All rights reserved.
            </div>
            <div className="flex gap-6">
               <a href="#" className="text-gray-500 hover:text-neon-blue transition-colors">Privacy</a>
               <a href="#" className="text-gray-500 hover:text-neon-blue transition-colors">Terms</a>
               <a href="#" className="text-gray-500 hover:text-neon-blue transition-colors">Contact</a>
            </div>
         </div>
      </footer>

    </div>
  );
};
