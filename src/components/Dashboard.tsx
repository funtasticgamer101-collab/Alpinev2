import React, { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../hooks/useAuth';
import { Business, Transaction, TransactionType } from '../types';
import { formatCurrency, cn } from '../lib/utils';
import { TrendingUp, TrendingDown, BookOpen, Coffee, Sparkles, ArrowRight, Mountain } from 'lucide-react';
import { motion } from 'motion/react';

export default function Dashboard({ 
  selectedBizId, 
  setActiveTab, 
  setSelectedBizId 
}: { 
  selectedBizId: string;
  setActiveTab: (tab: string) => void;
  setSelectedBizId: (id: string) => void;
}) {
  const { user } = useAuth();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    // Listen to businesses
    const bizUnsub = onSnapshot(collection(db, 'businesses'), (snap) => {
      setBusinesses(snap.docs.map(d => ({ id: d.id, ...d.data() } as Business)));
    });

    // Listen to transactions - filtered by user
    const transQuery = query(collection(db, 'transactions'), where('authorId', '==', user.uid));
    const transUnsub = onSnapshot(transQuery, (snap) => {
      setTransactions(snap.docs.map(d => ({ id: d.id, ...d.data() } as Transaction)));
      setLoading(false);
    });

    return () => {
      bizUnsub();
      transUnsub();
    };
  }, [user]);

  const filteredTransactions = selectedBizId === 'all' 
    ? transactions 
    : transactions.filter(t => t.businessId === selectedBizId);

  const filteredBusinesses = selectedBizId === 'all'
    ? businesses
    : businesses.filter(b => b.id === selectedBizId);

  const totalIncome = filteredTransactions
    .filter(t => t.type === TransactionType.INCOME)
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = filteredTransactions
    .filter(t => t.type === TransactionType.EXPENSE)
    .reduce((sum, t) => sum + t.amount, 0);

  const stats = [
    { label: 'Total Revenue', value: totalIncome, icon: TrendingUp, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
    { label: 'Total Expenses', value: totalExpenses, icon: TrendingDown, color: 'text-rose-400', bg: 'bg-rose-400/10' },
    { label: 'Net Profit', value: totalIncome - totalExpenses, icon: Sparkles, color: 'text-amber-400', bg: 'bg-amber-400/10' },
  ];

  return (
    <div className="space-y-10 pb-12">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-3xl font-black text-white tracking-tighter uppercase">Executive Suite</h2>
          <p className="text-slate-400 mt-1 font-medium italic">Operational overview of Montana Design & Pintlar Peak</p>
        </div>
        <div className="text-left md:text-right">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Global Session</p>
          <div className="flex items-center gap-2 px-3 py-1 bg-slate-900 rounded-full border border-slate-800 shadow-sm w-fit">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">{new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
          </div>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bento-card flex-row items-center justify-between group cursor-default"
          >
            <div className="space-y-1">
              <p className="text-[10px] font-black text-text-muted uppercase tracking-widest">{stat.label}</p>
              <h3 className="text-2xl font-black tracking-tight text-white">
                {formatCurrency(stat.value)}
              </h3>
              <p className="text-[10px] text-emerald-400 font-bold flex items-center gap-1 uppercase tracking-tight">
                <TrendingUp className="w-3 h-3" /> +12.4% Momentum
              </p>
            </div>
            <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110", stat.bg)}>
              <stat.icon className={cn("w-6 h-6", stat.color)} />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Businesses Section */}
      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              Strategic Portfolio
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredBusinesses.map((biz) => (
              <motion.div
                id={`biz-${biz.id}`}
                key={biz.id}
                whileHover={{ y: -5 }}
                className="bento-card !p-0 overflow-hidden group"
              >
                <div className="p-6 border-b border-slate-800/50">
                  <div className="flex items-center justify-between mb-4">
                    <span className={cn(
                      "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider",
                      biz.type === 'creative' ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20" : "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                    )}>
                      {biz.type}
                    </span>
                    <div className="w-8 h-8 rounded-lg bg-slate-800/50 border border-slate-700/50 flex items-center justify-center text-slate-500">
                      {biz.type === 'creative' ? <Sparkles className="w-4 h-4" /> : <Coffee className="w-4 h-4" />}
                    </div>
                  </div>
                  <h4 className="font-black text-lg text-white mb-1 tracking-tight">{biz.name}</h4>
                  <p className="text-xs text-text-muted leading-relaxed line-clamp-2">
                    {biz.description}
                  </p>
                </div>
                <div className="p-6 bg-slate-900/30 flex items-center justify-between">
                  <div className="space-y-1.5">
                    <p className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Health index</p>
                    <div className="w-24 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div className={cn("h-full rounded-full shadow-[0_0_8px_rgba(var(--color-accent-montana),0.5)]", biz.type === 'creative' ? "bg-indigo-500 w-[85%]" : "bg-amber-500 w-[92%]")} />
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                      setSelectedBizId(biz.id);
                      setActiveTab('ops');
                    }}
                    className="text-[11px] font-black text-indigo-400 hover:text-indigo-300 uppercase tracking-wider transition-colors"
                  >
                    Manage Ops
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* AI Insight Card - Fixed position in grid */}
        <div className="col-span-12 lg:col-span-4 min-h-full">
          <div className="bento-card bg-slate-900 border-slate-800 text-white min-h-full relative overflow-hidden group">
            <div className="relative z-10 space-y-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/10 rounded-lg backdrop-blur-md">
                  <Sparkles className="w-5 h-5 text-indigo-400" />
                </div>
                <h4 className="font-bold tracking-tight">AI Management Pro</h4>
              </div>
              <div className="space-y-4">
                <p className="text-slate-400 text-xs leading-relaxed font-medium">
                  "Revenue is trending <span className="text-emerald-400 font-bold">15% higher</span>. Suggested action: Launch the 'Alpine Roastery' campaign to optimize current traffic."
                </p>
                <div className="p-4 bg-indigo-600/20 border border-indigo-500/30 rounded-xl">
                  <p className="text-[10px] font-bold text-indigo-300 uppercase tracking-widest mb-2">Predicted Outcome</p>
                  <p className="text-sm font-bold">+$2,400 monthly rev</p>
                </div>
              </div>
              <button 
                onClick={() => setActiveTab('intelligence')}
                className="w-full py-3 bg-indigo-600 rounded-xl text-xs font-bold hover:bg-indigo-500 transition-all flex items-center justify-center gap-2"
              >
                Exec. Weekly Audit <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <Mountain className="absolute -bottom-10 -right-10 w-48 h-48 text-white/5 rotate-12" />
          </div>
        </div>
      </div>
    </div>
  );
}
