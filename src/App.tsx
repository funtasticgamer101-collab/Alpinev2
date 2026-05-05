/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AuthProvider, useAuth } from './hooks/useAuth';
import Layout from './components/Layout';
import { useState, useEffect } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from './lib/firebase';
import { Business } from './types';
import { Mountain, Coffee, Sparkles } from 'lucide-react';
import Dashboard from './components/Dashboard';
import Marketing from './components/Marketing';
import Financials from './components/Financials';
import Operations from './components/Operations';
import Intelligence from './components/Intelligence';
import StrategicAdvisor from './components/StrategicAdvisor';
import ProfileSettings from './components/ProfileSettings';
import GodMode from './components/GodMode';

function AppContent() {
  const { user, loading, signIn } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [selectedBizId, setSelectedBizId] = useState<string>('all');

  useEffect(() => {
    if (!user) return;
    const unsub = onSnapshot(collection(db, 'businesses'), (snap) => {
      const bizData = snap.docs.map(d => ({ id: d.id, ...d.data() } as Business));
      setBusinesses(bizData);
      // Don't auto-set to the first one if "all" is an option
    });
    return unsub;
  }, [user]);

  if (loading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-slate-950">
        <div className="animate-pulse flex flex-col items-center gap-6">
          <Mountain className="w-16 h-16 text-indigo-500 shadow-[0_0_30px_rgba(99,102,241,0.3)]" />
          <div className="flex gap-2">
            {[1, 2, 3].map(i => (
              <div key={i} className="w-2 h-2 rounded-full bg-indigo-500" style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="h-screen w-full flex bg-slate-950 overflow-hidden font-sans">
        <div className="flex-1 flex flex-col items-center justify-center p-12 relative z-10">
          <div className="max-w-md w-full text-center space-y-12">
            <div className="inline-flex items-center gap-4 bg-slate-900/50 px-6 py-2.5 rounded-full border border-slate-800 mb-4 backdrop-blur-md">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span className="text-white/80 text-[10px] font-black uppercase tracking-[0.2em]">Alpine Intelligence Suite v2.0</span>
            </div>
            
            <div className="space-y-6">
              <h1 className="text-7xl font-black tracking-tighter text-white leading-[0.9] uppercase">
                High Peak <br />
                <span className="text-indigo-500">Business.</span>
              </h1>
              <p className="text-slate-500 text-[11px] font-black uppercase tracking-widest leading-relaxed">
                Unified management for Montana Design Co & Pintlar Peak Coffee Co.
              </p>
            </div>

            <button 
              id="google-login"
              onClick={signIn}
              className="w-full bg-white text-slate-950 py-5 rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-4 hover:bg-slate-100 transition-all transform hover:-translate-y-1 active:scale-95 shadow-2xl shadow-indigo-500/20"
            >
              <img src="https://www.google.com/favicon.ico" className="w-5 h-5 grayscale group-hover:grayscale-0" alt="Google" />
              <span className="tracking-tight">Enter Executive Suite</span>
            </button>
          </div>
        </div>

        <div className="flex-1 relative hidden lg:block bg-indigo-600 overflow-hidden group">
          <div className="absolute inset-0 bg-slate-950 group-hover:opacity-90 transition-opacity" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,#4f46e5,transparent)] opacity-40" />
          
          <div className="absolute bottom-20 left-20 right-20 space-y-8">
            <div className="bento-card bg-slate-900/50 border-slate-800 backdrop-blur-xl p-8 space-y-8">
               <div className="flex -space-x-4">
                  <div className="w-14 h-14 rounded-full bg-indigo-500 flex items-center justify-center border-4 border-slate-950 text-white font-black text-xl italic outline outline-indigo-500/20">M</div>
                  <div className="w-14 h-14 rounded-full bg-amber-500 flex items-center justify-center border-4 border-slate-950 text-white font-black text-xl italic outline outline-amber-500/20">P</div>
               </div>
               <div className="space-y-4">
                 <p className="text-white text-xl font-black leading-tight tracking-tighter uppercase italic">
                   "Centralized precision. Scale operations across multiple entities with zero friction."
                 </p>
                 <div className="flex items-center gap-3">
                   <div className="w-8 h-1 bg-indigo-500 rounded-full shadow-[0_0_10px_#4f46e5]" />
                   <p className="text-indigo-400 text-[10px] font-black uppercase tracking-[0.25em]">Executive Summary</p>
                 </div>
               </div>
            </div>
          </div>
          
          <Mountain className="absolute -top-10 -right-10 w-96 h-96 text-white/5 rotate-12 pointer-events-none" />
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return (
        <Dashboard 
          selectedBizId={selectedBizId} 
          setActiveTab={setActiveTab} 
          setSelectedBizId={setSelectedBizId} 
        />
      );
      case 'marketing': return <Marketing selectedBizId={selectedBizId} />;
      case 'intelligence': return <Intelligence selectedBizId={selectedBizId} />;
      case 'advisor': return <StrategicAdvisor selectedBizId={selectedBizId} />;
      case 'finances': return <Financials selectedBizId={selectedBizId} />;
      case 'ops': return <Operations selectedBizId={selectedBizId} />;
      case 'settings': return <ProfileSettings />;
      case 'god': return <GodMode />;
      default: return (
        <Dashboard 
          selectedBizId={selectedBizId} 
          setActiveTab={setActiveTab} 
          setSelectedBizId={setSelectedBizId} 
        />
      );
    }
  };

  return (
    <Layout 
      activeTab={activeTab} 
      setActiveTab={setActiveTab} 
      businesses={businesses} 
      selectedBizId={selectedBizId} 
      setSelectedBizId={setSelectedBizId}
    >
      {renderContent()}
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
