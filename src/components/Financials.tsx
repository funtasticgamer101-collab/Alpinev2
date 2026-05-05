import React, { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot, addDoc, serverTimestamp, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../hooks/useAuth';
import { Business, Transaction, TransactionType } from '../types';
import { Plus, Trash2, Receipt, TrendingUp, TrendingDown, Filter, Sparkles, Mountain, AlertCircle, Loader2, RefreshCw } from 'lucide-react';
import { formatCurrency, formatDate, cn } from '../lib/utils';
import { geminiService } from '../lib/gemini';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Financials({ selectedBizId: globalBizId }: { selectedBizId: string }) {
  const { user } = useAuth();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedBiz, setSelectedBiz] = useState<string>('all');

  useEffect(() => {
    setSelectedBiz(globalBizId);
  }, [globalBizId]);
  
  // States for new transaction form
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TransactionType>(TransactionType.INCOME);
  const [bizForForm, setBizForForm] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [forecast, setForecast] = useState<any>(null);
  const [forecasting, setForecasting] = useState(false);

  useEffect(() => {
    if (!user) return;
    
    onSnapshot(collection(db, 'businesses'), (snap) => {
      const bizData = snap.docs.map(d => ({ id: d.id, ...d.data() } as Business));
      setBusinesses(bizData);
      if (bizData.length > 0 && !bizForForm) setBizForForm(bizData[0].id);
    });

    const transQuery = query(collection(db, 'transactions'), where('authorId', '==', user.uid));
    onSnapshot(transQuery, (snap) => {
      setTransactions(snap.docs.map(d => ({ id: d.id, ...d.data() } as Transaction)));
    });
  }, [user]);

  const filteredTrans = selectedBiz === 'all' 
    ? transactions 
    : transactions.filter(t => t.businessId === selectedBiz);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !amount || !bizForForm) return;

    try {
      await addDoc(collection(db, 'transactions'), {
        businessId: bizForForm,
        amount: parseFloat(amount),
        type,
        category,
        description,
        date: new Date().toISOString(),
        authorId: user.uid,
      });
      setAmount('');
      setCategory('');
      setDescription('');
    } catch (e) {
      console.error(e);
    }
  };

  const deleteTrans = async (id: string) => {
    await deleteDoc(doc(db, 'transactions', id));
  };

  const handleForecast = async () => {
    const biz = businesses.find(b => b.id === (selectedBiz === 'all' ? businesses[0].id : selectedBiz));
    if (!biz) return;

    setForecasting(true);
    try {
      const result = await geminiService.generateFinancialForecast(biz.name, filteredTrans);
      setForecast(result);
    } catch (e) {
      console.error(e);
    } finally {
      setForecasting(false);
    }
  };

  const chartData = filteredTrans
    .sort((a,b) => a.date.localeCompare(b.date))
    .slice(-10)
    .map(t => ({
      name: formatDate(t.date),
      val: t.type === TransactionType.INCOME ? t.amount : -t.amount
    }));

  return (
    <div className="space-y-10 pb-12">
      {/* Chart Section */}
      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-8 bento-card h-[28rem]">
          <div className="flex items-center justify-between mb-8" id="financial-header">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-indigo-500" />
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Growth Performance</h3>
            </div>
            <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800">
              {['All', 'MDC', 'PPC', 'TN'].map(t => (
                <button key={t} className={cn("px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all", t === 'All' ? "bg-indigo-500 text-white shadow-xl shadow-indigo-500/20" : "text-slate-500 hover:text-slate-300")}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height="80%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
              <XAxis dataKey="name" fontSize={10} axisLine={false} tickLine={false} tick={{fill: '#475569'}} />
              <YAxis fontSize={10} axisLine={false} tickLine={false} tick={{fill: '#475569'}} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#020617', borderRadius: '16px', border: '1px solid #1e293b', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.5)' }}
              />
              <Area type="monotone" dataKey="val" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
          <div className="bento-card bg-indigo-600 text-white flex-1 p-8 relative overflow-hidden flex flex-col">
             <div className="relative z-10 space-y-6 flex-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/20 rounded-lg">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <h4 className="font-bold tracking-tight">AI Financial Forecasting</h4>
                  </div>
                  <button 
                    onClick={handleForecast}
                    disabled={forecasting}
                    className="p-2 bg-white/10 rounded-lg hover:bg-white/20 transition-all disabled:opacity-50"
                  >
                    {forecasting ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                  </button>
                </div>

                {forecast ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                       <div className="p-3 bg-white/10 rounded-xl border border-white/10">
                          <p className="text-[9px] font-bold text-indigo-200 uppercase tracking-widest mb-1">Projected Rev</p>
                          <p className="text-sm font-black">{formatCurrency(forecast.projectedRevenue)}</p>
                       </div>
                       <div className="p-3 bg-white/10 rounded-xl border border-white/10">
                          <p className="text-[9px] font-bold text-indigo-200 uppercase tracking-widest mb-1">Growth</p>
                          <p className="text-sm font-black text-emerald-300">{forecast.projectedGrowth}</p>
                       </div>
                    </div>
                    <p className="text-[11px] text-white/80 leading-relaxed font-medium italic">
                      "{forecast.summary}"
                    </p>
                    <div className="flex items-center gap-2 px-3 py-2 bg-slate-900/40 rounded-lg">
                       <AlertCircle className={cn(
                         "w-3 h-3",
                         forecast.riskAssessment === 'Low' ? 'text-emerald-400' : 'text-amber-400'
                       )} />
                       <span className="text-[9px] font-bold uppercase tracking-widest">Risk Level: {forecast.riskAssessment}</span>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-white/80 text-xs leading-relaxed font-medium">
                      "Synthesize current ledger data to generate a multi-vector financial forecast."
                    </p>
                    <button 
                      onClick={handleForecast}
                      disabled={forecasting}
                      className="w-full bg-white text-indigo-600 py-3 rounded-xl font-bold text-[10px] uppercase tracking-widest hover:bg-indigo-50 transition-all flex items-center justify-center gap-2 shadow-xl shadow-indigo-900/20"
                    >
                      {forecasting ? 'Simulating...' : 'Execute Forecast'}
                    </button>
                  </div>
                )}
             </div>
             <Mountain className="absolute -bottom-10 -right-10 w-48 h-48 text-white/5 opacity-20 -rotate-12 pointer-events-none" />
          </div>
          <div className="bento-card border-emerald-500/20 bg-emerald-500/5 p-6">
            <h4 className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-2">Alpha Strategy</h4>
            <p className="text-xs text-emerald-500/80 font-medium leading-relaxed italic">
              {forecast?.recommendations?.[0] || "Optimize recurring expenditures to increase quarterly liquidity thresholds."}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Record Entry */}
        <div className="col-span-12 lg:col-span-4">
          <form onSubmit={handleAdd} id="financial-form" className="bento-card bg-slate-900 border-slate-800 text-white space-y-6">
            <h3 className="text-xs font-bold uppercase tracking-widest flex items-center gap-2">
              <Receipt className="w-4 h-4 text-indigo-400" />
              Manual Ledger Entry
            </h3>

            <div className="grid grid-cols-2 gap-2 bg-slate-800 p-1 rounded-xl">
              <button 
                type="button"
                onClick={() => setType(TransactionType.INCOME)}
                className={cn("py-2.5 rounded-lg text-[10px] font-bold transition-all", type === TransactionType.INCOME ? "bg-indigo-600 text-white shadow-lg" : "text-slate-400")}
              >
                Inflow
              </button>
              <button 
                type="button"
                onClick={() => setType(TransactionType.EXPENSE)}
                className={cn("py-2.5 rounded-lg text-[10px] font-bold transition-all", type === TransactionType.EXPENSE ? "bg-amber-600 text-white shadow-lg" : "text-slate-400")}
              >
                Outflow
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[9px] uppercase tracking-wider font-bold text-slate-500 ml-0.5">Entity Allocation</label>
                <select 
                  value={bizForForm}
                  onChange={(e) => setBizForForm(e.target.value)}
                  className="w-full bg-slate-800 border-none rounded-xl px-4 py-2.5 text-xs font-bold text-white focus:ring-1 focus:ring-indigo-500"
                >
                  {businesses.map(b => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[9px] uppercase tracking-wider font-bold text-slate-500 ml-0.5">Value ($)</label>
                <input 
                  type="number"
                  step="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-slate-800 border-none rounded-xl px-4 py-3 text-3xl font-black text-white placeholder:text-slate-700"
                  placeholder="0.00"
                />
              </div>

              <button className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold text-xs hover:bg-indigo-500 transition-all flex items-center justify-center gap-2">
                Commit to Ledger
              </button>
            </div>
          </form>
        </div>

        {/* Recent Ledger */}
        <div className="col-span-12 lg:col-span-8">
          <div className="bento-card !p-0 overflow-hidden min-h-full border-slate-800 bg-slate-900/30">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-950/50">
              <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Global Ledger Records</h3>
              <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">{filteredTrans.length} Entries</p>
            </div>
            
            <div className="divide-y divide-slate-800">
              {filteredTrans.length === 0 ? (
                <div className="p-20 text-center text-slate-600 italic text-[10px] uppercase font-black tracking-widest">No transaction history detected.</div>
              ) : (
                filteredTrans.sort((a,b) => b.date.localeCompare(a.date)).map(t => (
                  <div key={t.id} className="p-5 flex items-center justify-between group hover:bg-slate-900/50 transition-all">
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center border",
                        t.type === TransactionType.INCOME ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-amber-500/10 text-amber-500 border-amber-500/20"
                      )}>
                        {t.type === TransactionType.INCOME ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                      </div>
                      <div>
                        <p className="text-xs font-black text-white uppercase tracking-tight">{t.category || 'System Account'}</p>
                        <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest">
                          {businesses.find(b => b.id === t.businessId)?.name} <span className="text-slate-700">•</span> {formatDate(t.date)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <p className={cn(
                        "text-sm font-black tracking-tighter",
                        t.type === TransactionType.INCOME ? "text-emerald-400" : "text-white"
                      )}>
                        {t.type === TransactionType.INCOME ? '+' : '-'}{formatCurrency(t.amount)}
                      </p>
                      <button onClick={() => deleteTrans(t.id)} className="opacity-0 group-hover:opacity-100 p-2 text-slate-600 hover:text-rose-500 transition-all">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
