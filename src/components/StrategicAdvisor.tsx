import React, { useState, useEffect, useRef } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../hooks/useAuth';
import { Business } from '../types';
import { geminiService } from '../lib/gemini';
import { Send, MessageCircle, Bot, User, Loader2, Sparkles, BrainCircuit } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import ReactMarkdown from 'react-markdown';

interface Message {
  role: 'user' | 'model';
  content: string;
}

export default function StrategicAdvisor({ selectedBizId: globalBizId }: { selectedBizId: string }) {
  const { user } = useAuth();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [selectedBiz, setSelectedBiz] = useState<string>('');

  useEffect(() => {
    if (globalBizId !== 'all') {
      setSelectedBiz(globalBizId);
    }
  }, [globalBizId]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    const unsub = onSnapshot(collection(db, 'businesses'), (snap) => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() } as Business));
      setBusinesses(data);
      if (data.length > 0 && !selectedBiz) setSelectedBiz(data[0].id);
    });
    return () => unsub();
  }, [user]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || !selectedBiz || loading) return;

    const userMsg: Message = { role: 'user', content: input };
    const biz = businesses.find(b => b.id === selectedBiz)!;
    
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const history = messages.map(m => ({ role: m.role, parts: m.content }));
      const response = await geminiService.strategicChat(biz.name, biz.description, userMsg.content, history);
      setMessages(prev => [...prev, { role: 'model', content: response }]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100dvh-240px)] md:h-[calc(100vh-180px)] space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-white tracking-tighter uppercase">Strategic Advisor</h2>
          <p className="text-slate-500 text-[11px] font-black uppercase tracking-widest leading-none mt-1 sm:mt-0">Direct consultation with your brand's AI strategist</p>
        </div>
        
        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 w-full sm:w-auto overflow-x-auto no-scrollbar">
          {businesses.map(b => (
            <button
              key={b.id}
              onClick={() => {
                setSelectedBiz(b.id);
                setMessages([]);
              }}
              className={cn(
                "px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap",
                selectedBiz === b.id ? "bg-indigo-500 text-white shadow-xl shadow-indigo-500/20" : "text-slate-500 hover:text-slate-300"
              )}
            >
              {b.name.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden flex flex-col">
        {/* Chat Area */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-950/50"
        >
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 max-w-sm mx-auto">
              <div className="w-16 h-16 bg-indigo-500/10 rounded-2xl flex items-center justify-center text-indigo-400 animate-pulse border border-indigo-500/20">
                <BrainCircuit className="w-8 h-8" />
              </div>
              <div>
                <h3 className="font-black text-white uppercase tracking-tighter">Strategy Briefing Ready</h3>
                <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest leading-relaxed mt-1">
                  Ask Alpine AI about revenue growth, marketing tactics, or logistics optimization for {businesses.find(b => b.id === selectedBiz)?.name}.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-2 w-full pt-4">
                {["Suggest 3 marketing slogans", "Analyze monthly cashflow", "Plan a 12-month expansion"].map((q) => (
                  <button 
                    key={q}
                    onClick={() => { setInput(q); }}
                    className="p-3 bg-slate-900 border border-slate-800 rounded-xl text-[11px] font-black uppercase tracking-widest text-indigo-400 hover:bg-slate-800 transition-all text-left flex items-center justify-between group"
                  >
                    {q} <Sparkles className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <AnimatePresence>
            {messages.map((m, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className={cn(
                  "flex gap-4 max-w-[85%]",
                  m.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
                )}
              >
                <div className={cn(
                  "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 border border-slate-800 shadow-xl",
                  m.role === 'model' ? "bg-indigo-600 text-white" : "bg-slate-900 text-slate-500"
                )}>
                  {m.role === 'model' ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                </div>
                <div className={cn(
                  "p-4 rounded-2xl text-sm leading-relaxed",
                  m.role === 'model' 
                    ? "bg-slate-800 border border-slate-700 text-slate-300 shadow-xl markdown-body" 
                    : "bg-indigo-600 text-white"
                )}>
                  <ReactMarkdown>{m.content}</ReactMarkdown>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {loading && (
            <div className="flex gap-4 mr-auto animate-pulse">
                <div className="w-8 h-8 rounded-lg bg-slate-200 flex items-center justify-center text-white">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="p-4 rounded-2xl bg-white border border-border-main flex items-center gap-2">
                   <Loader2 className="w-3 h-3 animate-spin text-indigo-600" />
                   <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Synthesizing...</span>
                </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <form 
          onSubmit={handleSend}
          className="p-4 bg-slate-900 border-t border-slate-800 flex gap-4"
        >
          <input 
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your strategic objective..."
            className="flex-1 bg-slate-800 border border-slate-700 rounded-2xl px-6 py-4 text-sm font-medium text-white outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all placeholder:text-slate-600"
          />
          <button 
            type="submit"
            disabled={!input.trim() || loading}
            className="bg-indigo-500 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest flex items-center gap-2 hover:bg-indigo-400 transition-all disabled:opacity-50 shadow-xl shadow-indigo-500/20 border border-indigo-400/20"
          >
            <Send className="w-4 h-4" />
            <span className="hidden md:inline">Execute Memo</span>
          </button>
        </form>
      </div>
    </div>
  );
}
