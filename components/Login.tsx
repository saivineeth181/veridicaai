import React, { useState } from 'react';
import { User } from '../types';
import { api } from '../services/apiService';

interface LoginProps {
  onLogin: (user: User) => void;
  onBack?: () => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin, onBack }) => {
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setIsPopupOpen(true);
    setLoading(true);
    
    try {
      const user = await api.loginWithGoogle();
      onLogin(user);
    } catch (error) {
      console.error("Login failed", error);
    } finally {
      setIsPopupOpen(false);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-dark-bg overflow-hidden relative">
      {/* Background decoration */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-neon-purple/10 rounded-full blur-[120px]"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-neon-blue/10 rounded-full blur-[120px]"></div>

      {onBack && !isPopupOpen && (
        <button 
          onClick={onBack}
          className="absolute top-6 left-6 text-gray-400 hover:text-white flex items-center gap-2 transition-colors z-20"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Home
        </button>
      )}

      {/* Main Login Panel */}
      <div className={`glass-panel p-10 rounded-3xl w-full max-w-md text-center border border-white/10 transition-all duration-500 ${isPopupOpen ? 'opacity-30 scale-95 blur-sm' : 'opacity-100 scale-100'}`}>
        <div className="mb-8 flex justify-center">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-neon-blue via-neon-purple to-neon-pink flex items-center justify-center shadow-neon-blue animate-pulse">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                </svg>
            </div>
        </div>
        
        <h1 className="text-4xl font-bold text-white mb-2 tracking-tighter">Neon<span className="text-neon-blue">Link</span></h1>
        <p className="text-gray-500 mb-10 font-light">Creator OS & Link Automation</p>

        <button 
          onClick={handleGoogleLogin}
          className="w-full group relative flex items-center justify-center gap-3 bg-white text-gray-900 hover:bg-gray-100 px-6 py-4 rounded-2xl font-bold transition-all duration-300 shadow-xl"
        >
           <svg className="w-6 h-6" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          Sign in with Google
        </button>
      </div>

      {/* Simulated Google Popup */}
      {isPopupOpen && (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-4">
            <div className="bg-[#f1f3f4] w-full max-w-[360px] rounded-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
                <div className="bg-white p-6 pb-2">
                    <div className="flex justify-center mb-6">
                        <svg className="w-12" viewBox="0 0 24 24">
                            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                        </svg>
                    </div>
                    <h2 className="text-xl font-medium text-center text-[#202124] mb-1">Choose an account</h2>
                    <p className="text-sm text-center text-[#5f6368] mb-8">to continue to NeonLink</p>
                    
                    <div className="space-y-4 mb-10">
                        <div className="flex items-center gap-3 p-2 hover:bg-[#f8f9fa] border-t border-b border-gray-100 cursor-pointer">
                            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold">N</div>
                            <div className="flex-1">
                                <p className="text-sm font-medium text-[#3c4043]">Neo Anderson</p>
                                <p className="text-xs text-[#5f6368]">neo@matrix.com</p>
                            </div>
                        </div>
                    </div>
                </div>
                {loading && (
                    <div className="h-1 bg-gray-200 overflow-hidden">
                        <div className="h-full bg-blue-600 animate-[loading_2s_ease-in-out_infinite]" style={{ width: '30%', animationName: 'google-loading' }}></div>
                    </div>
                )}
            </div>
        </div>
      )}
      <style>{`
        @keyframes google-loading {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(350%); }
        }
      `}</style>
    </div>
  );
};
