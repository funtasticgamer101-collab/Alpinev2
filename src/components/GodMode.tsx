import React, { useEffect, useState } from 'react';
import { collection, onSnapshot, doc, updateDoc, deleteDoc, addDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../hooks/useAuth';
import { Business, Transaction, Post, Task } from '../types';
import { Shield, Save, Trash2, Plus, Search, Building2, Receipt, Megaphone, Boxes, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { cn, formatCurrency } from '../lib/utils';

export default function GodMode() {
  const { user } = useAuth();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activeTab, setActiveTab] = useState<'businesses' | 'finances' | 'marketing' | 'operations'>('businesses');
  const [searchTerm, setSearchTerm] = useState('');
  const [saving, setSaving] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;

    const unsubBiz = onSnapshot(collection(db, 'businesses'), (snap) => {
      setBusinesses(snap.docs.map(d => ({ id: d.id, ...d.data() } as Business)));
    });
    const unsubTrans = onSnapshot(collection(db, 'transactions'), (snap) => {
      setTransactions(snap.docs.map(d => ({ id: d.id, ...d.data() } as Transaction)));
    });
    const unsubPosts = onSnapshot(collection(db, 'posts'), (snap) => {
      setPosts(snap.docs.map(d => ({ id: d.id, ...d.data() } as Post)));
    });
    const unsubTasks = onSnapshot(collection(db, 'tasks'), (snap) => {
      setTasks(snap.docs.map(d => ({ id: d.id, ...d.data() } as Task)));
    });

    return () => {
      unsubBiz();
      unsubTrans();
      unsubPosts();
      unsubTasks();
    };
  }, [user]);

  const handleUpdate = async (collectionName: string, id: string, updates: any) => {
    setSaving(id);
    try {
      await updateDoc(doc(db, collectionName, id), {
        ...updates,
        updatedAt: new Date().toISOString()
      });
    } catch (e) {
      console.error(e);
    } finally {
      setTimeout(() => setSaving(null), 800);
    }
  };

  const handleDelete = async (collectionName: string, id: string) => {
    if (!confirm('Permanent deletion. Confirm operational bypass?')) return;
    try {
      await deleteDoc(doc(db, collectionName, id));
    } catch (e) {
      console.error(e);
    }
  };

  const filteredData = () => {
    const term = searchTerm.toLowerCase();
    switch (activeTab) {
      case 'businesses':
        return businesses.filter(b => b.name.toLowerCase().includes(term) || b.id.toLowerCase().includes(term));
      case 'finances':
        return transactions.filter(t => t.description.toLowerCase().includes(term) || t.id.toLowerCase().includes(term));
      case 'marketing':
        return posts.filter(p => p.content.toLowerCase().includes(term) || p.id.toLowerCase().includes(term));
      case 'operations':
        return tasks.filter(t => t.title.toLowerCase().includes(term) || t.id.toLowerCase().includes(term));
      default:
        return [];
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <Shield className="w-6 h-6 text-red-500 shadow-[0_0_15px_rgba(239,68,68,0.4)]" />
            <h2 className="text-2xl font-black text-white tracking-tighter uppercase">God Mode Command Center</h2>
          </div>
          <p className="text-slate-500 text-sm font-medium italic">Unrestricted administrative access to global data structures</p>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input 
              type="text"
              placeholder="Search global hex..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-[10px] font-black uppercase tracking-widest text-slate-300 w-64 focus:ring-2 focus:ring-red-500/20 outline-none transition-all placeholder:text-slate-600"
            />
          </div>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
        {[
          { id: 'businesses', label: 'Entities', icon: Building2 },
          { id: 'finances', label: 'Ledger', icon: Receipt },
          { id: 'marketing', label: 'Assets', icon: Megaphone },
          { id: 'operations', label: 'Logistics', icon: Boxes },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={cn(
              "flex items-center gap-2 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap",
              activeTab === tab.id 
                ? "bg-white text-slate-950 shadow-xl shadow-white/5" 
                : "bg-slate-900 text-slate-500 hover:text-slate-300 border border-slate-800"
            )}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4">
        {filteredData().map((item: any) => (
          <motion.div 
            key={item.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="bento-card border-red-50/50 hover:border-red-100 transition-colors group"
          >
            <div className="flex flex-col md:flex-row gap-6 items-start">
              <div className="flex-1 space-y-4 w-full">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">ID: {item.id}</span>
                  <div className="flex items-center gap-2">
                    {saving === item.id && <Loader2 className="w-3 h-3 animate-spin text-red-600" />}
                    <button 
                      onClick={() => activeTab === 'businesses' ? handleDelete('businesses', item.id) : 
                               activeTab === 'finances' ? handleDelete('transactions', item.id) :
                               activeTab === 'marketing' ? handleDelete('posts', item.id) :
                               handleDelete('tasks', item.id)}
                      className="p-1.5 text-slate-300 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {Object.entries(item).map(([key, value]) => {
                    if (['id', 'createdAt', 'updatedAt', 'authorId', 'businessId'].includes(key)) return null;
                    if (typeof value === 'object') return null;

                    return (
                      <div key={key} className="space-y-1">
                        <label className="text-[9px] font-black uppercase text-slate-500 tracking-tighter">{key}</label>
                        <input 
                          type="text"
                          defaultValue={String(value)}
                          onBlur={(e) => {
                            if (e.target.value !== String(value)) {
                              const val = !isNaN(Number(e.target.value)) && e.target.value !== '' ? Number(e.target.value) : e.target.value;
                              handleUpdate(
                                activeTab === 'businesses' ? 'businesses' : 
                                activeTab === 'finances' ? 'transactions' :
                                activeTab === 'marketing' ? 'posts' : 'tasks',
                                item.id,
                                { [key]: val }
                              );
                            }
                          }}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-[11px] font-black text-slate-300 focus:ring-1 focus:ring-red-500/20 outline-none"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        ))}

        {filteredData().length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-slate-300 border-2 border-dashed border-slate-100 rounded-3xl">
            <Search className="w-12 h-12 mb-4 opacity-10" />
            <p className="text-sm font-bold opacity-40 uppercase tracking-widest">No matching infrastructure found</p>
          </div>
        )}
      </div>
    </div>
  );
}
