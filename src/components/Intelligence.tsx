import React, { useEffect, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../hooks/useAuth';
import { Business } from '../types';
import { geminiService } from '../lib/gemini';
import { Sparkles, TrendingUp, Target, MessageSquare, Shield, Loader2, Search, ArrowRight, Activity, Radar, Globe } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

export default function Intelligence({ selectedBizId: globalBizId }: { selectedBizId: string }) {
  const { user } = useAuth();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [selectedBiz, setSelectedBiz] = useState<string>('');

  useEffect(() => {
    if (globalBizId !== 'all') {
      setSelectedBiz(globalBizId);
    }
  }, [globalBizId]);
  const [researchData, setResearchData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    
    const unsubscribe = onSnapshot(collection(db, 'businesses'), (snap) => {
      const bizData = snap.docs.map(d => ({ id: d.id, ...d.data() } as Business));
      setBusinesses(bizData);
      if (bizData.length > 0 && !selectedBiz) setSelectedBiz(bizData[0].id);
    });

    return () => unsubscribe();
  }, [user]);

  const runResearch = async () => {
    if (!selectedBiz) return;
    const biz = businesses.find(b => b.id === selectedBiz);
    if (!biz) return;

    setLoading(true);
    setResearchData(null);
    try {
      const result = await geminiService.generateMarketResearch(biz.name, biz.description);
      setResearchData(result);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const isCyber = businesses.find(b => b.id === selectedBiz)?.name.toLowerCase().includes('threat');

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-white tracking-tighter uppercase">Market Intelligence</h2>
          <p className="text-slate-500 text-[11px] font-black uppercase tracking-widest leading-none">Deep research and trend analysis powered by Alpine AI</p>
        </div>
        
        <div className="flex gap-2">
          <select 
            value={selectedBiz}
            onChange={(e) => setSelectedBiz(e.target.value)}
            className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-[11px] font-black uppercase tracking-widest text-slate-300 outline-none focus:ring-2 focus:ring-indigo-500/20 min-w-[180px]"
          >
            {businesses.map(b => (
              <option key={b.id} value={b.id} className="bg-slate-900">{b.name}</option>
            ))}
          </select>
          <button 
            disabled={loading || !selectedBiz}
            onClick={runResearch}
            className="bg-indigo-500 text-white px-6 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 hover:bg-indigo-400 transition-all disabled:opacity-50 shadow-xl shadow-indigo-500/10 border border-indigo-400/20"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            {isCyber ? 'Scan Threat Landscape' : 'Initiate Research'}
          </button>
        </div>
      </div>

      {isCyber && !researchData && !loading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           {[
             { label: 'Global Traffic', value: '2.4 PB/s', icon: Globe, color: 'text-sky-500' },
             { label: 'Node Status', value: 'Optimal', icon: Activity, color: 'text-emerald-500' },
             { label: 'Encryption', value: 'AES-256', icon: Shield, color: 'text-indigo-500' }
           ].map((stat, i) => (
             <div key={i} className="bento-card flex-row items-center gap-4">
                <div className={cn("p-2 rounded-lg bg-slate-50", stat.color)}>
                  <stat.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">{stat.label}</p>
                  <p className="text-sm font-bold text-slate-700">{stat.value}</p>
                </div>
             </div>
           ))}
        </div>
      )}

      {!researchData && !loading && (
        <div className="bento-card h-80 flex flex-col items-center justify-center text-slate-500 border-dashed border border-slate-800 bg-slate-950/40">
          <Radar className={cn("w-16 h-16 mb-6 opacity-20", isCyber && "animate-pulse")} />
          <p className="text-lg font-black tracking-tighter text-slate-400 uppercase">
            {isCyber ? 'ThreatNet Intelligence Hub' : 'Select a business to begin AI scanning'}
          </p>
          <p className="text-[10px] opacity-60 mt-2 font-black uppercase tracking-widest">
            {isCyber ? 'Active monitoring requires manual intelligence trigger' : 'Identify trends, competitors, and sentiment in seconds'}
          </p>
        </div>
      )}

      {loading && (
        <div className="bento-card h-[30rem] flex flex-col items-center justify-center">
            <div className="relative">
                <div className="absolute inset-0 bg-indigo-500/20 blur-3xl rounded-full scale-150 animate-pulse" />
                <Loader2 className="w-12 h-12 text-indigo-600 animate-spin relative" />
            </div>
            <p className="text-sm font-bold text-slate-400 mt-8 animate-pulse tracking-widest uppercase">
              {isCyber ? 'Decrypting Zero-Day Vectors...' : 'Scanning Global Markets...'}
            </p>
        </div>
      )}

      {researchData && (
        <div className="grid grid-cols-12 gap-6">
          {/* Trends Summary */}
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="col-span-12 lg:col-span-4 bento-card space-y-6"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                {isCyber ? <Radar className="w-5 h-5" /> : <TrendingUp className="w-5 h-5" />}
              </div>
              <h3 className="font-bold text-slate-800">{isCyber ? 'Threat Vectors' : 'Emerging Trends'}</h3>
            </div>
            <div className="space-y-4">
              {researchData.trends?.map((trend: string, i: number) => (
                <div key={i} className="p-4 bg-slate-950/40 rounded-xl border border-slate-800 group hover:border-emerald-500/30 transition-colors">
                  <p className="text-xs font-black uppercase tracking-tighter text-slate-400 leading-relaxed italic">"{trend}"</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Competitor Analysis */}
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="col-span-12 lg:col-span-4 bento-card space-y-6"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-500/10 text-indigo-400 rounded-xl flex items-center justify-center border border-indigo-500/20">
                <Target className="w-5 h-5" />
              </div>
              <h3 className="font-black text-white uppercase tracking-tighter tracking-widest">{isCyber ? 'Adversary Groups' : 'Competitor Analysis'}</h3>
            </div>
            <div className="space-y-4">
              {researchData.competitors?.map((comp: any, i: number) => (
                <div key={i} className="p-4 border border-slate-800 rounded-xl space-y-2 bg-slate-950/20">
                  <h4 className="text-[10px] font-black uppercase text-indigo-400 tracking-widest flex items-center gap-2">
                    <Shield className="w-3 h-3" />
                    {comp.name}
                  </h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed font-black uppercase italic tracking-tighter">{comp.strategy}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Sentiment & Insights */}
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="col-span-12 lg:col-span-4 space-y-6"
          >
            <div className="bento-card border-amber-500/20 bg-amber-500/5">
              <div className="flex items-center gap-3 mb-4">
                {isCyber ? <Activity className="w-5 h-5 text-amber-500" /> : <MessageSquare className="w-5 h-5 text-amber-500" />}
                <h3 className="font-black text-white uppercase tracking-tighter">{isCyber ? 'Breach Likelihood' : 'Market Sentiment'}</h3>
              </div>
              <p className="text-xs text-amber-500/80 leading-relaxed italic font-black uppercase tracking-tighter">{researchData.sentiment}</p>
            </div>

            <div className="bento-card bg-slate-900/50 border-slate-800 text-white relative overflow-hidden group">
               <div className="relative z-10 space-y-4">
                 <h3 className="text-[10px] font-black uppercase tracking-[0.25em] text-indigo-400">{isCyber ? 'Defensive Posture' : 'Actionable Insights'}</h3>
                 <div className="space-y-3">
                    {researchData.actionableInsights?.map((insight: string, i: number) => (
                        <div key={i} className="flex gap-3 text-xs font-medium leading-relaxed group/item">
                            <ArrowRight className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5 group-hover/item:translate-x-1 transition-transform" />
                            <p className="text-slate-300">{insight}</p>
                        </div>
                    ))}
                 </div>
               </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
