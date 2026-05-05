import React, { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../hooks/useAuth';
import { Business, Post, PostStatus } from '../types';
import { geminiService } from '../lib/gemini';
import { Sparkles, Calendar, MessageSquare, Plus, Send, Loader2, Instagram, Facebook, Linkedin, Bot, Clock, Eye, Trash2, CheckCircle2, AlertCircle, RefreshCw, Twitter, Share2, BarChart3, TrendingUp, Users, Heart, MessageCircle, Megaphone } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn, formatDate, formatCurrency } from '../lib/utils';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

interface Draft {
  content: string;
  platform: string;
  tone: string;
  imageSuggestion: string;
}

export default function Marketing({ selectedBizId: globalBizId }: { selectedBizId: string }) {
  const { user } = useAuth();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [selectedBiz, setSelectedBiz] = useState<string>('');

  useEffect(() => {
    if (globalBizId !== 'all') {
      setSelectedBiz(globalBizId);
    }
  }, [globalBizId]);
  const [aiTopic, setAiTopic] = useState('');
  const [generating, setGenerating] = useState(false);
  const [aiDrafts, setAiDrafts] = useState<Draft[]>([]);
  
  // New States for Scheduling & Preview
  const [activeDraft, setActiveDraft] = useState<Draft | null>(null);
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('10:00');
  const [critique, setCritique] = useState<string | null>(null);
  const [critiquing, setCritiquing] = useState(false);
  const [previewPlatform, setPreviewPlatform] = useState<'instagram' | 'twitter' | 'linkedin'>('instagram');
  const [viewMode, setViewMode] = useState<'campaigns' | 'analytics'>('campaigns');
  
  // Campaign Brainstorming
  const [campaignIdeas, setCampaignIdeas] = useState<any[]>([]);
  const [brainstorming, setBrainstorming] = useState(false);

  useEffect(() => {
    if (!user) return;
    
    const unsubBiz = onSnapshot(collection(db, 'businesses'), (snap) => {
      const bizData = snap.docs.map(d => ({ id: d.id, ...d.data() } as Business));
      setBusinesses(bizData);
      if (bizData.length > 0 && !selectedBiz && globalBizId === 'all') setSelectedBiz(bizData[0].id);
    });

    const postsQuery = query(collection(db, 'posts'), where('authorId', '==', user.uid));
    const unsubPosts = onSnapshot(postsQuery, (snap) => {
      setPosts(snap.docs.map(d => ({ id: d.id, ...d.data() } as Post)));
    });

    return () => {
      unsubBiz();
      unsubPosts();
    };
  }, [user]);

  const handleGenerate = async () => {
    if (!selectedBiz || !aiTopic) return;
    const biz = businesses.find(b => b.id === selectedBiz);
    if (!biz) return;

    setGenerating(true);
    setAiDrafts([]);
    try {
      const result = await geminiService.generateSocialContent(biz.name, biz.description, aiTopic);
      setAiDrafts(result);
    } catch (e) {
      console.error(e);
    } finally {
      setGenerating(false);
    }
  };

  const handleBrainstorm = async () => {
    if (!selectedBiz) return;
    const biz = businesses.find(b => b.id === selectedBiz);
    if (!biz) return;

    setBrainstorming(true);
    setCampaignIdeas([]);
    try {
      const trends = [
        "Hyper-saturated sensory content",
        "Low-fi vertical storytelling",
        "Sustainability as a status symbol",
        "Data-driven personal utility"
      ];
      const result = await geminiService.generateCampaignIdeas(biz.name, biz.description, trends);
      setCampaignIdeas(result);
    } catch (e) {
      console.error(e);
    } finally {
      setBrainstorming(false);
    }
  };

  const getCritique = async (draft: Draft) => {
    setCritiquing(true);
    setCritique(null);
    try {
      const feedback = await geminiService.strategicChat(
        businesses.find(b => b.id === selectedBiz)?.name || '',
        "You are a social media expert.",
        `Critique this social media post for ${draft.platform} and provide a 1-sentence tip to improve engagement: "${draft.content}"`,
        []
      );
      setCritique(feedback);
    } catch (e) {
      console.error(e);
    } finally {
      setCritiquing(false);
    }
  };

  const finalizeSchedule = async () => {
    if (!user || !activeDraft || !scheduledDate) return;
    
    const scheduledAt = new Date(`${scheduledDate}T${scheduledTime}`).toISOString();
    
    try {
      await addDoc(collection(db, 'posts'), {
        businessId: selectedBiz,
        content: activeDraft.content,
        status: PostStatus.SCHEDULED,
        scheduledAt,
        platforms: [activeDraft.platform],
        authorId: user.uid,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      
      setAiDrafts(prev => prev.filter(d => d !== activeDraft));
      setActiveDraft(null);
      setCritique(null);
    } catch (e) {
      console.error(e);
    }
  };

  const deletePost = async (id: string) => {
    try {
      const { deleteDoc, doc } = await import('firebase/firestore');
      await deleteDoc(doc(db, 'posts', id));
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-10 pb-12">
      {/* View Switcher */}
      <div className="flex bg-slate-950 rounded-2xl p-1 border border-slate-800 w-fit mx-auto mb-4">
        <button 
          onClick={() => setViewMode('campaigns')}
          className={cn(
            "px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2",
            viewMode === 'campaigns' ? "bg-indigo-500 text-white shadow-xl shadow-indigo-500/20" : "text-slate-500 hover:text-slate-300"
          )}
        >
          <Megaphone className="w-4 h-4" />
          Content Campaigns
        </button>
        <button 
          onClick={() => setViewMode('analytics')}
          className={cn(
            "px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2",
            viewMode === 'analytics' ? "bg-indigo-500 text-white shadow-xl shadow-indigo-500/20" : "text-slate-500 hover:text-slate-300"
          )}
        >
          <BarChart3 className="w-4 h-4" />
          Performance Intelligence
        </button>
      </div>

      {viewMode === 'campaigns' ? (
        <div className="grid grid-cols-12 gap-6">
        {/* Generator Sidebar - Compact card */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
          <div className="bento-card space-y-6">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <Bot className="w-4 h-4" />
              Content Engine
            </h3>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-wider font-bold text-text-muted ml-0.5">Focus Entity</label>
                <select 
                  id="biz-select"
                  value={selectedBiz}
                  onChange={(e) => setSelectedBiz(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs font-black uppercase tracking-wider text-slate-300 outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  {businesses.map(b => (
                    <option key={b.id} value={b.id} className="bg-slate-900">{b.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-wider font-bold text-text-muted ml-0.5">Campaign Context</label>
                <textarea 
                  id="ai-topic"
                  placeholder="e.g., New morning roast at Pintlar Peak..."
                  value={aiTopic}
                  onChange={(e) => setAiTopic(e.target.value)}
                  rows={4}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-xs font-medium text-slate-300 outline-none focus:ring-2 focus:ring-indigo-500/20 placeholder:text-slate-600 resize-none font-mono"
                />
              </div>

              <button 
                id="generate-btn"
                disabled={generating || !aiTopic}
                onClick={handleGenerate}
                className="w-full bg-indigo-600 text-white py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-700 transition-all disabled:opacity-50 text-xs"
              >
                {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                {generating ? 'Engineering...' : 'Generate Concepts'}
              </button>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <button 
                disabled={brainstorming}
                onClick={handleBrainstorm}
                className="w-full border border-indigo-200 text-indigo-600 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-50 transition-all disabled:opacity-50 text-[10px] uppercase tracking-widest"
              >
                {brainstorming ? <Loader2 className="w-3 h-3 animate-spin" /> : <Bot className="w-3 h-3" />}
                {brainstorming ? 'Analyzing Trends...' : 'Brainstorm Campaigns'}
              </button>
            </div>
          </div>

          <div className="bento-card bg-indigo-900 border-indigo-800 text-white">
            <p className="text-[9px] font-bold uppercase tracking-widest text-indigo-300 mb-2">Strategy Intelligence</p>
            <p className="text-xs leading-relaxed font-medium opacity-80">
              "Evocative imagery of the Pintlar Range is currently performing <span className="text-emerald-400 font-bold">2.4x better</span> than product-only shots."
            </p>
          </div>
        </div>

        {/* Drafts & Previews Area */}
        <div className="col-span-12 lg:col-span-8 space-y-8">
          <AnimatePresence mode="wait">
            {campaignIdeas.length > 0 && !activeDraft && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="bento-card border-indigo-500/20 bg-indigo-500/5 mb-8"
              >
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xs font-black uppercase tracking-[0.2em] text-indigo-400 flex items-center gap-2">
                     <Sparkles className="w-4 h-4" />
                     Strategic Campaign Blueprints
                  </h3>
                  <button 
                    onClick={() => setCampaignIdeas([])}
                    className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-slate-300"
                  >
                    Clear Ideas
                  </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {campaignIdeas.map((idea, i) => (
                    <div key={i} className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl shadow-black/20 space-y-4">
                       <h4 className="font-black text-white text-sm tracking-tight">{idea.title}</h4>
                       <div className="space-y-3">
                          <div>
                            <p className="text-[9px] font-black uppercase text-slate-500 tracking-widest mb-1">Theme</p>
                            <p className="text-[11px] text-slate-300 font-bold leading-relaxed italic">"{idea.theme}"</p>
                          </div>
                          <div>
                            <p className="text-[9px] font-black uppercase text-slate-500 tracking-widest mb-1">Target</p>
                            <p className="text-[11px] text-white font-black">{idea.audience}</p>
                          </div>
                          <div className="space-y-1.5">
                            <p className="text-[9px] font-black uppercase text-slate-500 tracking-widest mb-1">Hook Vectors</p>
                            {idea.hooks.map((hook: string, hi: number) => (
                              <div key={hi} className="flex gap-2 text-[11px] text-slate-400 font-medium font-mono">
                                 <span className="text-indigo-400">•</span>
                                 {hook}
                              </div>
                            ))}
                          </div>
                       </div>
                       <button 
                         onClick={() => {
                           setAiTopic(`Campaign: ${idea.title}. Strategy: ${idea.strategy}`);
                           setCampaignIdeas([]);
                         }}
                         className="w-full py-2 bg-slate-950 border border-slate-800 text-white rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-black/20"
                       >
                         Execute Post Concepts
                       </button>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeDraft ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-8"
              >
                {/* Deployment Config */}
                <div className="space-y-6">
                  <div className="bento-card border-indigo-500/20 bg-slate-900/50">
                    <button 
                      onClick={() => { setActiveDraft(null); setCritique(null); }}
                      className="text-[10px] font-black text-slate-500 uppercase tracking-widest hover:text-indigo-400 mb-6 flex items-center gap-2 transition-colors"
                    >
                       Back to concepts
                    </button>
                    
                    <h3 className="font-black text-white uppercase tracking-tighter mb-6 flex items-center gap-2">
                       <Clock className="w-4 h-4 text-indigo-400" />
                       Deployment Settings
                    </h3>

                    <div className="space-y-4">
                       <div className="space-y-1.5">
                         <label className="text-[10px] uppercase tracking-widest font-black text-slate-500 ml-0.5">Publish Date</label>
                         <input 
                           type="date"
                           value={scheduledDate}
                           onChange={(e) => setScheduledDate(e.target.value)}
                           className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs font-black uppercase tracking-wider text-slate-300 focus:ring-2 focus:ring-indigo-500/20 outline-none"
                         />
                       </div>
                       <div className="space-y-1.5">
                         <label className="text-[10px] uppercase tracking-widest font-black text-slate-500 ml-0.5">Publish Time</label>
                         <input 
                           type="time"
                           value={scheduledTime}
                           onChange={(e) => setScheduledTime(e.target.value)}
                           className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs font-black uppercase tracking-wider text-slate-300 focus:ring-2 focus:ring-indigo-500/20 outline-none"
                         />
                       </div>
                       
                       <div className="pt-4 space-y-4">
                         <button 
                           onClick={() => getCritique(activeDraft)}
                           disabled={critiquing}
                           className="w-full py-3 rounded-xl border border-dashed border-indigo-500/30 text-indigo-400 font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 hover:bg-indigo-500/10 transition-all"
                         >
                           {critiquing ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                           {critique ? 'Refresh AI Critique' : 'Run Pre-flight Critique'}
                         </button>

                         {critique && (
                           <div className="p-4 bg-indigo-500/5 border border-indigo-500/20 rounded-xl relative overflow-hidden">
                              <div className="absolute top-0 right-0 p-2 opacity-10">
                                <Bot className="w-8 h-8 text-indigo-400" />
                              </div>
                              <p className="text-[9px] font-black uppercase tracking-widest text-indigo-400 mb-1">AI Recommendation</p>
                              <p className="text-[11px] text-indigo-200/80 italic font-mono leading-relaxed">{critique}</p>
                           </div>
                         )}
                       </div>

                       <button 
                        onClick={finalizeSchedule}
                        disabled={!scheduledDate}
                        className="w-full bg-indigo-500 text-white py-4 rounded-xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-3 hover:bg-indigo-400 transition-all shadow-xl shadow-indigo-500/20 disabled:opacity-50 mt-4"
                       >
                         <CheckCircle2 className="w-4 h-4" />
                         Finalize content mission
                       </button>
                    </div>
                  </div>
                </div>

                {/* Social Preview */}
                <div className="space-y-6">
                  <div className="flex bg-slate-950 rounded-xl border border-slate-800 p-1 w-fit">
                    {(['instagram', 'twitter', 'linkedin'] as const).map(p => (
                      <button
                        key={p}
                        onClick={() => setPreviewPlatform(p)}
                        className={cn(
                          "px-4 py-2 rounded-lg transition-all",
                          previewPlatform === p ? "bg-slate-900 text-white shadow-xl shadow-black/20 border border-slate-800" : "text-slate-500 hover:text-slate-300"
                        )}
                      >
                        {p === 'instagram' && <Instagram className="w-4 h-4" />}
                        {p === 'twitter' && <Twitter className="w-4 h-4" />}
                        {p === 'linkedin' && <Linkedin className="w-4 h-4" />}
                      </button>
                    ))}
                  </div>

                  <div className="bento-card bg-slate-900/50 shadow-2xl shadow-indigo-500/5 p-0 overflow-hidden max-w-[340px] border-slate-800">
                    <div className="p-4 border-b border-slate-800 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-[10px] font-black italic border border-slate-700 text-white uppercase">
                        {businesses.find(b => b.id === selectedBiz)?.name[0]}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-black text-white uppercase tracking-tight truncate">{businesses.find(b => b.id === selectedBiz)?.name}</p>
                        <p className="text-[9px] font-black uppercase tracking-widest text-indigo-400">Sponsored Intelligence</p>
                      </div>
                    </div>
                    
                    <div className="aspect-square bg-slate-950 relative group overflow-hidden border-b border-slate-800">
                       <div className="absolute inset-0 flex items-center justify-center p-8 text-center opacity-70 transition-opacity">
                          <p className="text-[10px] font-black tracking-widest uppercase text-slate-500 italic leading-relaxed">
                            "{activeDraft.imageSuggestion}"
                          </p>
                       </div>
                       <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 to-transparent" />
                    </div>

                    <div className="p-4 space-y-3">
                      <div className="flex items-center gap-4 text-slate-400">
                         <Instagram className="w-5 h-5 pointer-events-none" />
                         <MessageSquare className="w-5 h-5" />
                         <Share2 className="w-5 h-5 ml-auto" />
                      </div>
                      <p className="text-[11px] text-slate-300 leading-relaxed font-mono">
                        <span className="font-black uppercase tracking-wider text-white mr-2">{businesses.find(b => b.id === selectedBiz)?.name.toLowerCase().replace(/\s+/g, '')}</span>
                        {activeDraft.content}
                      </p>
                      <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest pt-2 border-t border-slate-800">AI-Synthesized Context</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : aiDrafts.length > 0 ? (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-6"
              >
                {aiDrafts.map((draft, i) => (
                  <motion.div 
                    key={i}
                    whileHover={{ y: -4 }}
                    className="bento-card group h-full justify-between"
                  >
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className={cn(
                          "pill bg-slate-900 border border-slate-800 text-[9px] font-black uppercase tracking-widest",
                          draft.platform === 'Instagram' ? "text-pink-400" : "text-sky-400"
                        )}>
                          {draft.platform || 'General'}
                        </span>
                        <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">{draft.tone || 'Neutral'}</span>
                      </div>
                      <p className="text-xs text-slate-300 font-mono leading-relaxed">"{draft.content}"</p>
                      <div className="p-3 bg-slate-950/50 rounded-xl border border-dashed border-slate-800">
                        <p className="text-[9px] font-black uppercase tracking-widest text-slate-500 mb-1">Visual Directive</p>
                        <p className="text-[10px] text-slate-400 italic font-mono leading-tight">"{draft.imageSuggestion}"</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => setActiveDraft(draft)}
                      className="mt-6 w-full py-2.5 rounded-lg border border-slate-800 text-[10px] font-black uppercase tracking-widest text-slate-300 hover:bg-slate-800 hover:text-white transition-all flex items-center justify-center gap-2"
                    >
                      <Eye className="w-3 h-3" /> Preview & Configure
                    </button>
                  </motion.div>
                ))}
              </motion.div>
            ) : (
             !generating && (
              <div className="flex flex-col items-center justify-center h-64 bento-card border-dashed border border-slate-800 bg-slate-950/40 text-slate-500">
                <Sparkles className="w-10 h-10 mb-4 opacity-20" />
                <p className="text-[10px] font-black uppercase tracking-widest">Generate to populate social queue</p>
              </div>
             )
            )}
          </AnimatePresence>

          {/* Published/Scheduled Feed */}
          {posts.length > 0 && (
            <div className="mt-10 space-y-4">
              <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <Calendar className="w-4 h-4 text-indigo-400" />
                Scheduled Timeline
              </h3>
              
              <div className="grid grid-cols-1 gap-4">
                {posts.sort((a,b) => b.createdAt.localeCompare(a.createdAt)).map(post => (
                  <div key={post.id} className="bento-card !py-4 flex flex-row items-center gap-4 group">
                    <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center flex-shrink-0 group-hover:bg-indigo-500/20 transition-colors">
                      <MessageSquare className="w-5 h-5 text-indigo-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-[9px] font-black uppercase tracking-widest text-indigo-400">
                          {businesses.find(b => b.id === post.businessId)?.name}
                        </span>
                        <span className="text-[10px] text-slate-700">•</span>
                        <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">{formatDate(post.scheduledAt)}</span>
                      </div>
                      <p className="text-xs text-white font-black uppercase tracking-tight truncate leading-none">
                        {post.content}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-md">
                        {post.status}
                      </span>
                      <button 
                        onClick={() => deletePost(post.id)}
                        className="p-2 text-slate-600 hover:text-rose-500 transition-colors opacity-0 md:opacity-100 group-hover:opacity-100"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      ) : (
        <div className="space-y-12">
           <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[
                { label: 'Total Reach', val: '124.2K', change: '+14%', icon: Users, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
                { label: 'Avg Engagement', val: '5.8%', change: '+0.4%', icon: Heart, color: 'text-rose-400', bg: 'bg-rose-500/10' },
                { label: 'Social Converts', val: '842', change: '+22%', icon: TrendingUp, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
                { label: 'AI Efficiency', val: '98%', change: '+5%', icon: Bot, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
              ].map((stat, i) => (
                <div key={i} className="bento-card">
                   <div className="flex justify-between items-start mb-4">
                      <div className={cn("p-2 rounded-xl", stat.bg)}>
                        <stat.icon className={cn("w-5 h-5", stat.color)} />
                      </div>
                      <span className="text-[10px] font-black text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">{stat.change}</span>
                   </div>
                   <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{stat.label}</p>
                   <p className="text-2xl font-black text-white tracking-tighter uppercase">{stat.val}</p>
                </div>
              ))}
           </div>

           <div className="grid grid-cols-12 gap-6">
              <div className="col-span-12 lg:col-span-8 bento-card h-96">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-8 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-indigo-500" />
                  Growth Trajectory (Combined Entities)
                </h3>
                <ResponsiveContainer width="100%" height="80%">
                  <BarChart data={[
                    { name: 'Mon', p: 400, l: 240 },
                    { name: 'Tue', p: 300, l: 139 },
                    { name: 'Wed', p: 200, l: 980 },
                    { name: 'Thu', p: 278, l: 390 },
                    { name: 'Fri', p: 189, l: 480 },
                    { name: 'Sat', p: 239, l: 380 },
                    { name: 'Sun', p: 349, l: 430 },
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                    <XAxis dataKey="name" fontSize={10} axisLine={false} tickLine={false} tick={{fill: '#475569'}} />
                    <YAxis fontSize={10} axisLine={false} tickLine={false} tick={{fill: '#475569'}} />
                    <Tooltip cursor={{fill: '#0f172a'}} contentStyle={{ backgroundColor: '#020617', borderRadius: '16px', border: '1px solid #1e293b', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.5)' }} />
                    <Bar dataKey="p" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={20} name="Post Reach" />
                    <Bar dataKey="l" fill="#10b981" radius={[4, 4, 0, 0]} barSize={20} name="Lead Velocity" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="col-span-12 lg:col-span-4 bento-card border-indigo-500/20 bg-indigo-500/5">
                <h3 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-6">AI Attribution Model</h3>
                <div className="space-y-6">
                   {[
                     { label: 'Direct Response', val: 62, color: 'bg-indigo-500' },
                     { label: 'Dark Social', val: 24, color: 'bg-slate-700' },
                     { label: 'Assisted Conv', val: 14, color: 'bg-emerald-500' },
                   ].map((attr, i) => (
                     <div key={i} className="space-y-2">
                        <div className="flex justify-between text-[11px] font-black uppercase tracking-wider">
                           <span className="text-slate-400">{attr.label}</span>
                           <span className="text-slate-200">{attr.val}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                           <div className={cn("h-full rounded-full", attr.color)} style={{ width: `${attr.val}%` }} />
                        </div>
                     </div>
                   ))}
                   
                   <div className="pt-6 border-t border-slate-800">
                      <p className="text-[10px] text-slate-500 font-bold leading-relaxed italic uppercase tracking-tighter">
                        * Intelligence suggests increasing budget for <span className="text-indigo-400 font-black underline">Educational Video</span> content to bypass current dark-social blind spots.
                      </p>
                   </div>
                </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
}
