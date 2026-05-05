import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { LayoutDashboard, Megaphone, ReceiptText, Boxes, LogOut, Mountain, Sparkles, MessageCircle, Settings, Shield } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';
import OmniAssistant from './OmniAssistant';

import { Business } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  businesses: Business[];
  selectedBizId: string;
  setSelectedBizId: (id: string) => void;
}

export default function Layout({ 
  children, 
  activeTab, 
  setActiveTab, 
  businesses, 
  selectedBizId, 
  setSelectedBizId 
}: LayoutProps) {
  const { logout, user } = useAuth();

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'marketing', label: 'Creative', icon: Megaphone },
    { id: 'intelligence', label: 'Intelligence', icon: Sparkles },
    { id: 'advisor', label: 'Advisor', icon: MessageCircle },
    { id: 'finances', label: 'Financials', icon: ReceiptText },
    { id: 'ops', label: 'Logistics', icon: Boxes },
    { id: 'settings', label: 'Eco System', icon: Settings },
    { id: 'god', label: 'God Mode', icon: Shield },
  ];

  return (
    <div className="flex h-[100dvh] bg-bg-main font-sans overflow-hidden">
      {/* Sidebar - Compact Bento Style */}
      <aside className="hidden md:flex w-20 bg-slate-950 border-r border-slate-900 flex-col items-center py-8 gap-10 flex-shrink-0">
        <button 
          onClick={() => setActiveTab('dashboard')}
          className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20 hover:scale-105 transition-transform"
        >
          <Mountain className="w-6 h-6" />
        </button>

        <nav className="flex-1 space-y-6">
          {menuItems.map((item) => (
            <button
              id={`nav-${item.id}`}
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-12 h-12 flex items-center justify-center rounded-xl transition-all duration-300 group relative",
                activeTab === item.id 
                  ? "bg-indigo-500/10 text-indigo-400 shadow-sm" 
                  : "text-slate-500 hover:bg-slate-900 hover:text-slate-300"
              )}
              title={item.label}
            >
              <item.icon className="w-5 h-5" />
              {activeTab === item.id && (
                <motion.div 
                  layoutId="active-indicator"
                  className="absolute -right-10 w-1.5 h-6 bg-indigo-500 rounded-full shadow-[0_0_12px_rgba(99,102,241,0.5)]" 
                />
              )}
            </button>
          ))}
        </nav>

        <div className="mt-auto space-y-6 flex flex-col items-center">
          <img 
            src={user?.photoURL || `https://ui-avatars.com/api/?name=${user?.displayName}`} 
            className="w-10 h-10 rounded-full border-2 border-slate-800 shadow-sm" 
            alt="Avatar"
          />
          <button 
            id="logout-btn"
            onClick={logout}
            className="w-10 h-10 flex items-center justify-center text-rose-500/70 hover:bg-rose-500/10 hover:text-rose-400 rounded-xl transition-colors"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-24 md:pb-0 relative">
        {/* Header - Bento Style */}
        <header className="h-16 md:h-20 bg-slate-950/50 backdrop-blur-xl border-b border-slate-900 flex items-center justify-between px-4 md:px-10 flex-shrink-0 z-40 sticky top-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setActiveTab('dashboard')}
              className="group flex items-center gap-3 hover:opacity-80 transition-opacity"
            >
              <Mountain className="w-6 h-6 text-indigo-500 md:hidden" />
              <h1 className="text-lg md:text-xl font-black tracking-tight text-white hidden sm:block">
                Alpine <span className="text-slate-500 font-normal">OmniManager</span>
              </h1>
            </button>
            <div className="flex bg-slate-900 p-1 rounded-full border border-slate-800 ml-4 hidden md:flex overflow-hidden">
              <button
                onClick={() => setSelectedBizId('all')}
                className={cn(
                  "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider transition-all",
                  selectedBizId === 'all' 
                    ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/20" 
                    : "text-slate-500 hover:text-slate-300"
                )}
              >
                All Entities
              </button>
              {businesses.map((biz) => (
                <button
                  key={biz.id}
                  onClick={() => setSelectedBizId(biz.id)}
                  className={cn(
                    "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider transition-all",
                    selectedBizId === biz.id 
                      ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/20" 
                      : "text-slate-500 hover:text-slate-300"
                  )}
                >
                  {biz.name}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4">
             <div className="bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-xl flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest hidden sm:inline-block">System Online</span>
             </div>
             
             <div className="md:hidden flex items-center gap-3">
                <img 
                  src={user?.photoURL || `https://ui-avatars.com/api/?name=${user?.displayName}`} 
                  className="w-8 h-8 rounded-full border border-slate-800" 
                  alt="Avatar"
                />
                <button onClick={logout} className="p-2 text-rose-500/70 hover:bg-rose-500/10 rounded-lg">
                  <LogOut className="w-4 h-4" />
                </button>
             </div>
          </div>
        </header>

        <OmniAssistant />

        {/* Content View */}
        <main className="flex-1 overflow-y-auto bg-bg-main p-4 sm:p-6 lg:p-10">
          <div className="max-w-7xl mx-auto">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              {children}
            </motion.div>
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-950/95 backdrop-blur-xl border-t border-slate-900 px-2 pt-2 pb-6 z-50">
        <div className="flex items-center justify-between overflow-x-auto no-scrollbar gap-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "flex flex-col items-center justify-center p-2 min-w-[64px] rounded-xl transition-all flex-shrink-0",
                activeTab === item.id 
                  ? "text-indigo-400 bg-indigo-500/10" 
                  : "text-slate-500 hover:text-slate-300"
              )}
            >
              <item.icon className="w-5 h-5 mb-1" />
              <span className="text-[8px] font-black uppercase tracking-widest">{item.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
