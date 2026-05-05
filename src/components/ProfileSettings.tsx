import React, { useEffect, useState } from 'react';
import { collection, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../hooks/useAuth';
import { Business, BusinessType } from '../types';
import { Building2, Save, CheckCircle2, Loader2, Info } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

export default function ProfileSettings() {
  const { user } = useAuth();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [saving, setSaving] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    const unsub = onSnapshot(collection(db, 'businesses'), (snap) => {
      setBusinesses(snap.docs.map(d => ({ id: d.id, ...d.data() } as Business)));
    });
    return unsub;
  }, [user]);

  const handleUpdate = async (id: string, updates: Partial<Business>) => {
    setSaving(id);
    try {
      await updateDoc(doc(db, 'businesses', id), updates);
    } catch (e) {
      console.error(e);
    } finally {
      setTimeout(() => setSaving(null), 1000);
    }
  };

  return (
    <div className="max-w-4xl space-y-8 pb-12">
      <div>
        <h2 className="text-2xl font-black text-white tracking-tighter uppercase">Business Ecosystem</h2>
        <p className="text-slate-500 text-[11px] font-black uppercase tracking-widest leading-none">Manage operational profiles for your active entities</p>
      </div>

      <div className="grid gap-6">
        {businesses.map((biz) => (
          <motion.div 
            key={biz.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bento-card hover:border-indigo-500/20 transition-all"
          >
            <div className="flex flex-col md:flex-row gap-8">
              <div className="md:w-1/3 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-2xl shadow-indigo-500/20 border border-indigo-400/20">
                    <Building2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-black text-white uppercase tracking-tight">{biz.name}</h3>
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400">{biz.id}</p>
                  </div>
                </div>
                
                <div className="p-4 bg-slate-950/40 rounded-xl space-y-2 border border-slate-800">
                   <div className="flex items-center gap-2 text-slate-600">
                      <Info className="w-3.5 h-3.5" />
                      <span className="text-[9px] font-black uppercase tracking-[0.2em]">Metadata</span>
                   </div>
                   <div className="flex justify-between items-center text-[11px] font-black uppercase tracking-wider">
                      <span className="text-slate-500">Industry</span>
                      <span className="text-white">{biz.type}</span>
                   </div>
                   <div className="flex justify-between items-center text-[11px] font-black uppercase tracking-wider">
                      <span className="text-slate-500">Status</span>
                      <span className="text-emerald-400">Active</span>
                   </div>
                </div>
              </div>

              <div className="flex-1 space-y-6">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-widest font-black text-slate-500 ml-0.5">Formal Name</label>
                  <input 
                    type="text"
                    defaultValue={biz.name}
                    onBlur={(e) => {
                      if (e.target.value !== biz.name) handleUpdate(biz.id, { name: e.target.value });
                    }}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs font-black uppercase tracking-widest text-slate-300 outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-widest font-black text-slate-500 ml-0.5">Strategic Description</label>
                  <textarea 
                    defaultValue={biz.description}
                    onBlur={(e) => {
                      if (e.target.value !== biz.description) handleUpdate(biz.id, { description: e.target.value });
                    }}
                    rows={3}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-[11px] font-medium text-slate-400 outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all resize-none italic font-mono"
                  />
                </div>

                <div className="flex justify-end">
                  <div className={cn(
                    "flex items-center gap-2 text-[10px] font-black uppercase tracking-widest transition-all",
                    saving === biz.id ? "text-indigo-600 opacity-100" : "text-emerald-500 opacity-0"
                  )}>
                    {saving === biz.id ? (
                      <>
                        <Loader2 className="w-3 h-3 animate-spin" />
                        Syncing...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3 h-3" />
                        Synchronized
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
